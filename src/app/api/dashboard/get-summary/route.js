import { createConnection } from '@/lib/db';
import { NextResponse } from 'next/server';
import { getSessionUser, getInventoryUserId } from "@/lib/auth";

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
            -- Total sales revenue
            (SELECT 
                COALESCE(SUM(sl.selling_price * sl.sold_qty), 0) 
            FROM sales_log sl
            JOIN product_variants pv ON sl.variant_id = pv.id
            JOIN products p ON pv.product_id = p.id
            WHERE p.user_id = ?) AS total_sales,

            -- Total purchases cost
            (SELECT 
                COALESCE(SUM(CASE WHEN pv.qty_per_box IS NOT NULL THEN pv.unit_price / pv.qty_per_box ELSE pv.unit_price END * stl.quantity), 0)
            FROM stock_log stl
            JOIN product_variants pv ON stl.variant_id = pv.id
            JOIN products p ON p.id = pv.product_id
            WHERE p.user_id = ?) AS total_purchases,

            -- Total COGS (Cost of Goods Sold)
            (SELECT
                COALESCE(SUM(sl.sold_qty * 
                    CASE 
                        WHEN pv.qty_per_box IS NOT NULL THEN pv.unit_price / pv.qty_per_box 
                        ELSE pv.unit_price 
                    END
                ), 0)
            FROM sales_log sl
            JOIN product_variants pv ON sl.variant_id = pv.id
            JOIN products p ON pv.product_id = p.id
            WHERE p.user_id = ?) AS total_cogs,

            -- Total Income (Profit = Revenue - COGS)
            (SELECT
                COALESCE(SUM(sl.sold_qty * (
                    sl.selling_price - 
                    CASE 
                        WHEN pv.qty_per_box IS NOT NULL THEN pv.unit_price / pv.qty_per_box 
                        ELSE pv.unit_price 
                    END
                )), 0)
            FROM sales_log sl
            JOIN product_variants pv ON sl.variant_id = pv.id
            JOIN products p ON pv.product_id = p.id
            WHERE p.user_id = ?) AS total_income
        `, [inventoryUserId, inventoryUserId, inventoryUserId, inventoryUserId]);
        connection.release();
        return NextResponse.json({
            total_income: rows[0].total_income,
            total_sales: rows[0].total_sales,
            total_purchases: rows[0].total_purchases
        })

    } catch (error) {
        console.error("Error fetching dashboard data:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}