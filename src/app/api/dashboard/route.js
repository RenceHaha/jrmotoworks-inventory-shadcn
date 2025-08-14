import { createConnection } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
    try{
        const connection = await createConnection();
        const [rows] = await connection.query(`
            SELECT
                SUM(CASE WHEN cs.stock = 0 THEN 1 ELSE 0 END) AS out_of_stock,
                SUM(CASE WHEN cs.stock BETWEEN 1 AND 10 THEN 1 ELSE 0 END) AS low_stock,
                SUM(CASE WHEN cs.stock > 10 THEN 1 ELSE 0 END) AS in_stock,
                (SELECT COUNT(*) FROM products WHERE is_active = 1) AS total_products
            FROM current_stock cs;
        `);

        const [rows2] = await connection.query(`
            SELECT
                SUM(cs.stock * pv.selling_price) AS value
            FROM current_stock cs
            JOIN product_variants pv ON cs.variant_id = pv.id
        `);
        const inventoryValue = rows2[0];
        return NextResponse.json({
            out_of_stock: rows[0].out_of_stock,
            low_stock: rows[0].low_stock,
            in_stock: rows[0].in_stock,
            total_products: rows[0].total_products,
            inventoryValue: inventoryValue.value,
        })

    }catch(error){
        console.error("Error fetching dashboard data:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}