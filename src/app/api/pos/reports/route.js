import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

// GET - Fetch sales reports with optional date filtering
export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');

        const connection = await createConnection();

        // Build date filter
        let dateFilter = '';
        const params = [];
        if (startDate && endDate) {
            dateFilter = 'WHERE DATE(sl.created_at) BETWEEN ? AND ?';
            params.push(startDate, endDate);
        } else if (startDate) {
            dateFilter = 'WHERE DATE(sl.created_at) >= ?';
            params.push(startDate);
        } else if (endDate) {
            dateFilter = 'WHERE DATE(sl.created_at) <= ?';
            params.push(endDate);
        }

        // Get sales data
        const [salesRows] = await connection.query(`
      SELECT
        sl.id,
        sl.variant_id,
        sl.selling_price,
        sl.sold_qty,
        sl.created_at,
        p.name AS product,
        b.name AS brand,
        p.category,
        s.name AS supplier,
        (sl.selling_price * sl.sold_qty) AS total
      FROM sales_log sl
      JOIN product_variants pv ON sl.variant_id = pv.id
      JOIN products p ON pv.product_id = p.id
      LEFT JOIN brands b ON p.brand_id = b.id
      LEFT JOIN suppliers s ON pv.supplier_id = s.id
      ${dateFilter}
      ORDER BY sl.created_at DESC
    `, params);

        // Get summary data
        const [summaryRows] = await connection.query(`
      SELECT
        COUNT(*) AS total_transactions,
        COALESCE(SUM(sl.sold_qty), 0) AS total_items_sold,
        COALESCE(SUM(sl.selling_price * sl.sold_qty), 0) AS total_revenue
      FROM sales_log sl
      ${dateFilter}
    `, params);

        // Get top selling products
        const [topProducts] = await connection.query(`
      SELECT
        p.name AS product,
        b.name AS brand,
        SUM(sl.sold_qty) AS total_sold,
        SUM(sl.selling_price * sl.sold_qty) AS total_revenue
      FROM sales_log sl
      JOIN product_variants pv ON sl.variant_id = pv.id
      JOIN products p ON pv.product_id = p.id
      LEFT JOIN brands b ON p.brand_id = b.id
      ${dateFilter}
      GROUP BY p.id, p.name, b.name
      ORDER BY total_sold DESC
      LIMIT 10
    `, params);

        // Get sales by category
        const [salesByCategory] = await connection.query(`
      SELECT
        p.category,
        COUNT(*) AS transactions,
        SUM(sl.sold_qty) AS items_sold,
        SUM(sl.selling_price * sl.sold_qty) AS revenue
      FROM sales_log sl
      JOIN product_variants pv ON sl.variant_id = pv.id
      JOIN products p ON pv.product_id = p.id
      ${dateFilter}
      GROUP BY p.category
    `, params);

        await connection.release();

        return NextResponse.json({
            sales: salesRows,
            summary: summaryRows[0] || { total_transactions: 0, total_items_sold: 0, total_revenue: 0 },
            topProducts: topProducts,
            salesByCategory: salesByCategory
        });
    } catch (error) {
        console.error("Error fetching sales reports:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
