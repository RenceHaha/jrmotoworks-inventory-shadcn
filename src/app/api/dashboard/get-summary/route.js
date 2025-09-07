import { createConnection } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
    try{
        const connection = await createConnection();
        const [rows] = await connection.query(`
            SELECT 
            -- Total sales revenue
            (SELECT 
                COALESCE(SUM(sl.selling_price * sl.sold_qty), 0) 
            FROM sales_log sl) AS total_sales,

            -- Total purchases cost
            (SELECT 
                COALESCE(SUM(CASE WHEN p.qty_per_box THEN pv.unit_price / p.qty_per_box ELSE pv.unit_price END * stl.quantity), 0)
            FROM stock_log stl
            JOIN product_variants pv ON stl.variant_id = pv.id
            JOIN products p ON p.id = pv.product_id) AS total_purchases,

            -- Total COGS (Cost of Goods Sold)
            (SELECT
                COALESCE(SUM(sl.sold_qty * 
                    CASE 
                        WHEN p.qty_per_box IS NOT NULL THEN pv.unit_price / p.qty_per_box 
                        ELSE pv.unit_price 
                    END
                ), 0)
            FROM sales_log sl
            JOIN product_variants pv ON sl.variant_id = pv.id
            JOIN products p ON pv.product_id = p.id) AS total_cogs,

            -- Total Income (Profit = Revenue - COGS)
            (SELECT
                COALESCE(SUM(sl.sold_qty * (
                    sl.selling_price - 
                    CASE 
                        WHEN p.qty_per_box IS NOT NULL THEN pv.unit_price / p.qty_per_box 
                        ELSE pv.unit_price 
                    END
                )), 0)
            FROM sales_log sl
            JOIN product_variants pv ON sl.variant_id = pv.id
            JOIN products p ON pv.product_id = p.id) AS total_income
        `);
        connection.release();
        return NextResponse.json({
            total_income : rows[0].total_income,
            total_sales : rows[0].total_sales,
            total_purchases : rows[0].total_purchases
        })

    }catch(error){
        console.error("Error fetching dashboard data:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}