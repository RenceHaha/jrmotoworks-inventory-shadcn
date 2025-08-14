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
                COALESCE(SUM(pv.unit_price * stl.quantity), 0)
            FROM stock_log stl
            JOIN product_variants pv ON stl.variant_id = pv.id) AS total_purchases,

            -- Total income (profit)
            (SELECT
                COALESCE(SUM(sl.sold_qty * (sl.selling_price - pv.unit_price)), 0)
            FROM sales_log sl
            JOIN product_variants pv ON sl.variant_id = pv.id) AS total_income;

        `);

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