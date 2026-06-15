import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSessionUser, getInventoryUserId } from "@/lib/auth";
import { createNotification } from "@/lib/notifications";

export const dynamic = 'force-dynamic';

// GET - Fetch all products with variants for POS catalog (filtered by user)
export async function GET() {
    try {
        // Get the logged-in user's inventory user ID
        const sessionUser = await getSessionUser();
        if (!sessionUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        const inventoryUserId = getInventoryUserId(sessionUser);

        const connection = await createConnection();

        const [rows] = await connection.query(`
      SELECT
        p.id AS product_id,
        p.name AS product,
        p.model,
        p.category,
        p.stock_type AS stockType,
        p.unit_of_measure AS unitOfMeasure,
        b.name AS brand,
        pv.qty_per_box AS qtyPerBox,
        pv.id AS variant_id,
        s.name AS supplier,
        pv.selling_price AS selling,
        cs.stock
      FROM products p
      LEFT JOIN product_variants pv ON p.id = pv.product_id AND pv.is_active = 1
      LEFT JOIN brands b ON pv.brand_id = b.id
      LEFT JOIN suppliers s ON pv.supplier_id = s.id
      LEFT JOIN current_stock cs ON pv.id = cs.variant_id
      WHERE p.is_active = 1 AND p.user_id = ?
      ORDER BY p.name, pv.id
    `, [inventoryUserId]);

        const productsMap = new Map();

        rows.forEach(row => {
            if (!productsMap.has(row.product_id)) {
                productsMap.set(row.product_id, {
                    id: row.product_id,
                    product: row.product,
                    model: row.model,
                    category: row.category,
                    stockType: row.stockType || 'counted',
                    unitOfMeasure: row.unitOfMeasure || 'pcs',
                    brand: row.brand,
                    qtyPerBox: row.qtyPerBox,
                    subRows: [],
                });
            }

            const product = productsMap.get(row.product_id);
            if (row.variant_id) {
                product.subRows.push({
                    id: row.variant_id,
                    product: product.product,
                    brand: product.brand,
                    category: product.category,
                    stockType: product.stockType,
                    unitOfMeasure: product.unitOfMeasure,
                    supplier: row.supplier || 'N/A',
                    selling: row.selling || 0,
                    stock: row.stock || 0,
                });
            }
        });

        const products = Array.from(productsMap.values());
        await connection.release();
        return NextResponse.json(products);
    } catch (error) {
        console.error("Error fetching products for POS:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// POST - Record a cart checkout (multiple items)
export async function POST(request) {
    try {
        // Get the logged-in user's inventory user ID
        const sessionUser = await getSessionUser();
        if (!sessionUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        const inventoryUserId = getInventoryUserId(sessionUser);

        const body = await request.json();
        const { items } = body;

        // Validate items array
        if (!items || !Array.isArray(items) || items.length === 0) {
            return NextResponse.json(
                { error: "Cart is empty" },
                { status: 400 }
            );
        }

        const connection = await createConnection();

        // Validate all items have sufficient stock
        for (const item of items) {
            const { variant_id, sold_qty } = item;

            if (!variant_id || !sold_qty || sold_qty <= 0) {
                await connection.release();
                return NextResponse.json(
                    { error: "Invalid item in cart" },
                    { status: 400 }
                );
            }

            const [stockRows] = await connection.query(
                `SELECT cs.stock FROM current_stock cs
                 JOIN product_variants pv ON cs.variant_id = pv.id
                 JOIN products p ON pv.product_id = p.id
                 WHERE cs.variant_id = ? AND p.user_id = ?`,
                [variant_id, inventoryUserId]
            );

            if (stockRows.length === 0 || stockRows[0].stock < sold_qty) {
                await connection.release();
                return NextResponse.json(
                    { error: `Insufficient stock for ${item.product_name || 'item'}` },
                    { status: 400 }
                );
            }
        }

        // Process all items
        let totalAmount = 0;
        let totalItems = 0;
        const itemDetails = [];

        for (const item of items) {
            const { variant_id, selling_price, sold_qty, product_name } = item;

            // Insert into sales_log
            await connection.query(
                `INSERT INTO sales_log (variant_id, selling_price, sold_qty, user_id) VALUES (?, ?, ?, ?)`,
                [variant_id, selling_price, sold_qty, inventoryUserId]
            );

            totalAmount += selling_price * sold_qty;
            totalItems += sold_qty;
            itemDetails.push({
                product: product_name,
                qty: sold_qty,
                price: selling_price,
                subtotal: selling_price * sold_qty
            });
        }

        // Create single activity log entry for the entire transaction
        const activityRecord = {
            action: 'checkout',
            items: itemDetails,
            total_amount: totalAmount,
            item_count: totalItems,
            actor_id: sessionUser.userId,
            actor_name: sessionUser.username
        };

        const [activityResult] = await connection.query(
            'INSERT INTO activity_history (record, user_id) VALUES (?, ?)',
            [JSON.stringify(activityRecord), inventoryUserId]
        );

        const activityId = activityResult.insertId;

        // Create notification for manager if user is staff (also sends to Telegram)
        if (sessionUser.role === "staff" && sessionUser.parentId) {
            // Build descriptive item list for Telegram
            const itemSummary = itemDetails.map(item =>
                `• ${item.qty}x ${item.product} — ₱${item.subtotal.toLocaleString()}`
            ).join('\n');

            const telegramMessage = `${itemSummary}\n\n💰 Total: ₱${totalAmount.toLocaleString()}`;

            await createNotification(
                sessionUser.parentId,
                'sale',
                activityId,  // Link to activity_history
                telegramMessage
            );
        }

        await connection.release();
        return NextResponse.json({
            success: true,
            message: `Checkout complete: ${totalItems} item(s) - ₱${totalAmount.toLocaleString()}`
        });
    } catch (error) {
        console.error("Error processing checkout:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
