import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

// GET - Fetch all products with variants for POS catalog
export async function GET() {
    try {
        const connection = await createConnection();

        const [rows] = await connection.query(`
      SELECT
        p.id AS product_id,
        p.name AS product,
        p.model,
        p.category,
        b.name AS brand,
        p.qty_per_box AS qtyPerBox,
        pv.id AS variant_id,
        s.name AS supplier,
        pv.selling_price AS selling,
        cs.stock
      FROM products p
      LEFT JOIN product_variants pv ON p.id = pv.product_id AND pv.is_active = 1
      LEFT JOIN brands b ON p.brand_id = b.id
      LEFT JOIN suppliers s ON pv.supplier_id = s.id
      LEFT JOIN current_stock cs ON pv.id = cs.variant_id
      WHERE p.is_active = 1
      ORDER BY p.name, pv.id
    `);

        const productsMap = new Map();

        rows.forEach(row => {
            if (!productsMap.has(row.product_id)) {
                productsMap.set(row.product_id, {
                    id: row.product_id,
                    product: row.product,
                    model: row.model,
                    category: row.category,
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

// POST - Record a sale transaction
export async function POST(request) {
    try {
        const body = await request.json();
        const { variant_id, selling_price, sold_qty } = body;

        // Validate required fields
        if (!variant_id || !selling_price || !sold_qty) {
            return NextResponse.json(
                { error: "Missing required fields: variant_id, selling_price, sold_qty" },
                { status: 400 }
            );
        }

        if (sold_qty <= 0) {
            return NextResponse.json(
                { error: "Quantity must be greater than 0" },
                { status: 400 }
            );
        }

        const connection = await createConnection();

        // Check available stock
        const [stockRows] = await connection.query(
            `SELECT stock FROM current_stock WHERE variant_id = ?`,
            [variant_id]
        );

        if (stockRows.length === 0 || stockRows[0].stock < sold_qty) {
            await connection.release();
            return NextResponse.json(
                { error: "Insufficient stock available" },
                { status: 400 }
            );
        }

        // Get product info for activity log
        const [productInfo] = await connection.query(
            `SELECT p.name as product_name FROM product_variants pv 
             JOIN products p ON pv.product_id = p.id 
             WHERE pv.id = ?`,
            [variant_id]
        );

        // Insert into sales_log
        await connection.query(
            `INSERT INTO sales_log (variant_id, selling_price, sold_qty) VALUES (?, ?, ?)`,
            [variant_id, selling_price, sold_qty]
        );

        // Log the sale in activity_history
        const activityRecord = {
            action: 'record_sale',
            variant_id: variant_id,
            product_name: productInfo[0]?.product_name || 'Unknown',
            quantity_sold: sold_qty,
            selling_price: selling_price,
            total_amount: selling_price * sold_qty
        };

        await connection.query(
            'INSERT INTO activity_history (record) VALUES (?)',
            [JSON.stringify(activityRecord)]
        );

        await connection.release();
        return NextResponse.json({
            success: true,
            message: `Successfully recorded sale of ${sold_qty} unit(s)`
        });
    } catch (error) {
        console.error("Error recording sale:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
