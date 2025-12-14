import { createConnection } from '@/lib/db';
import { NextResponse } from 'next/server';
import { getSessionUser, getInventoryUserId } from "@/lib/auth";

export async function GET(request) {
    try {
        // Get the logged-in user's inventory user ID
        const sessionUser = await getSessionUser();
        if (!sessionUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        const inventoryUserId = getInventoryUserId(sessionUser);

        // Get low stock threshold from query params (default to 10)
        const { searchParams } = new URL(request.url);
        const lowStockThreshold = parseInt(searchParams.get("threshold") || "10", 10);

        const connection = await createConnection();
        const [rows] = await connection.query(`
            SELECT
                SUM(CASE WHEN cs_data.stock = 0 THEN 1 ELSE 0 END) AS out_of_stock,
                SUM(CASE WHEN cs_data.stock BETWEEN 1 AND ? THEN 1 ELSE 0 END) AS low_stock,
                SUM(CASE WHEN cs_data.stock > ? THEN 1 ELSE 0 END) AS in_stock,
                (SELECT COUNT(*) FROM products WHERE is_active = 1 AND user_id = ?) AS total_products
            FROM products p
            JOIN product_variants pv ON pv.product_id = p.id
            LEFT JOIN (
                SELECT 
                	variant_id,
					SUM(stock) as stock
                FROM current_stock cs
                LEFT JOIN product_variants pv ON pv.id = cs.variant_id
                LEFT JOIN products p ON  p.id = pv.product_id
                WHERE p.user_id = ?
                GROUP BY product_id
			) AS cs_data ON cs_data.variant_id = pv.id 
            WHERE p.user_id = ?
        `, [lowStockThreshold, lowStockThreshold, inventoryUserId, inventoryUserId, inventoryUserId]);

        const [rows2] = await connection.query(`
            SELECT
                SUM(cs.stock * pv.selling_price) AS value
            FROM current_stock cs
            JOIN product_variants pv ON cs.variant_id = pv.id
            JOIN products p ON pv.product_id = p.id
            WHERE p.user_id = ?
        `, [inventoryUserId]);
        const inventoryValue = rows2[0];
        connection.release();
        return NextResponse.json({
            out_of_stock: rows[0]?.out_of_stock || 0,
            low_stock: rows[0]?.low_stock || 0,
            in_stock: rows[0]?.in_stock || 0,
            total_products: rows[0]?.total_products || 0,
            inventoryValue: inventoryValue?.value || 0,
            lowStockThreshold: lowStockThreshold, // Return the threshold being used
        })

    } catch (error) {
        console.error("Error fetching dashboard data:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}