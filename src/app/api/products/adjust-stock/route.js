import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSessionUser, getInventoryUserId } from "@/lib/auth";

export async function POST(req) {
    // Get the logged-in user's inventory user ID
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const inventoryUserId = getInventoryUserId(sessionUser);

    const body = await req.json();
    const { id, adjustmentQuantity, reason } = body;

    let connection;
    try {
        connection = await createConnection();
        await connection.beginTransaction();

        if (!id) {
            return NextResponse.json({ error: "Variant ID is required" }, { status: 400 });
        }

        if (adjustmentQuantity === undefined || adjustmentQuantity === 0) {
            return NextResponse.json({ error: "Adjustment quantity is required and cannot be zero" }, { status: 400 });
        }

        // Verify variant belongs to user and get current info including stock_type
        const [query] = await connection.query(
            `SELECT pv.id as variant_id, p.id as product_id, p.name as productName, p.stock_type, cs.stock, pv.unit_price
        FROM product_variants pv
        LEFT JOIN products p ON p.id = pv.product_id
        LEFT JOIN current_stock cs ON cs.variant_id = pv.id
        WHERE pv.id = ? AND p.user_id = ?`,
            [id, inventoryUserId]
        );

        if (query.length === 0) {
            await connection.rollback();
            return NextResponse.json({ error: `Product variant(${id}) not found` }, { status: 404 });
        }

        const productObj = query[0];
        const currentStock = Number(productObj.stock) || 0;
        const targetStock = Number(adjustmentQuantity);

        // Calculate the difference between target (physical count) and current stock
        const adjustment = targetStock - currentStock;

        // No change needed
        if (adjustment === 0) {
            await connection.rollback();
            return NextResponse.json({ message: "Stock is already at this level" }, { status: 200 });
        }

        // Positive adjustment = add to stock_log (found more stock)
        // Negative adjustment = add to remove_log (stock missing - counts as loss)
        if (adjustment > 0) {
            await connection.query(
                "INSERT INTO stock_log(variant_id, quantity, user_id) VALUES (?, ?, ?)",
                [id, adjustment, inventoryUserId]
            );
        } else {
            await connection.query(
                "INSERT INTO remove_log(variant_id, removed_qty) VALUES (?, ?)",
                [id, Math.abs(adjustment)]
            );
        }

        // If item was 'uncounted', convert to 'counted' now that we have a count
        if (productObj.stock_type === 'uncounted') {
            await connection.query(
                "UPDATE products SET stock_type = 'counted' WHERE id = ?",
                [productObj.product_id]
            );
        }

        const activityRecord = {
            action: 'adjust_stock',
            adjustment_type: adjustment > 0 ? 'increase' : 'decrease',
            product_id: productObj.product_id,
            product_name: productObj.productName,
            variant_id: id,
            adjustment: adjustment,
            previous_stock: currentStock,
            new_stock: targetStock,
            reason: reason || null,
            description: adjustment > 0
                ? `Stock adjusted: added ${adjustment} unit(s) to ${productObj.productName} (${currentStock} → ${targetStock})`
                : `Stock adjusted: removed ${Math.abs(adjustment)} unit(s) from ${productObj.productName} (${currentStock} → ${targetStock})`,
            actor_id: sessionUser.userId,
            actor_name: sessionUser.username
        };

        await connection.query(
            'INSERT INTO activity_history (record, user_id) VALUES (?, ?)',
            [JSON.stringify(activityRecord), inventoryUserId]
        );

        await connection.commit();

        const action = adjustment > 0 ? 'added to' : 'removed from';
        return NextResponse.json({
            message: `${Math.abs(adjustment)} unit(s) ${action} stock successfully`,
            newStock: currentStock + adjustment
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }
        console.error("Error adjusting stock:", error);
        return NextResponse.json({ error: `Failed to adjust stock: ${error.message}` }, { status: 500 });
    } finally {
        if (connection) {
            connection.release();
        }
    }
}
