import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        const connection = await createConnection();

        const [kpi] = await connection.query(
            `WITH
          -- Calculate total units sold
          total_units AS (
              SELECT SUM(sold_qty) AS units_sold
              FROM sales_log
          ),

          -- Count distinct products sold
          distinct_products AS (
              SELECT COUNT(DISTINCT pv.product_id) AS products
              FROM sales_log sl
              JOIN product_variants pv ON pv.id = sl.variant_id
          ),

          -- Total sales (revenue)
          sales AS (
              SELECT 
                  COALESCE(SUM(sl.sold_qty * sl.selling_price), 0) AS total_sales
              FROM sales_log sl
              JOIN product_variants pv ON sl.variant_id = pv.id
              JOIN products p ON p.id = pv.product_id
          ),

          -- Total cost of goods sold
          cogs AS (
              SELECT 
                  COALESCE(SUM(sl.sold_qty * 
                      CASE 
                          WHEN pv.qty_per_box IS NOT NULL THEN pv.unit_price / pv.qty_per_box 
                          ELSE pv.unit_price 
                      END
                  ), 0) AS total_cogs
              FROM sales_log sl
              JOIN product_variants pv ON sl.variant_id = pv.id
              JOIN products p ON pv.product_id = p.id
          )

          SELECT
              tu.units_sold,
              dp.products,
              s.total_sales,
              c.total_cogs,
              (s.total_sales - c.total_cogs) AS income
          FROM total_units tu
          CROSS JOIN distinct_products dp
          CROSS JOIN sales s
          CROSS JOIN cogs c
        `)
        connection.release();
        return NextResponse.json({
            units_sold: kpi[0].units_sold | 0,
            total_sales: kpi[0].total_sales | 0,
            products: kpi[0].products | 0,
            total_income: kpi[0].income | 0
        });

    } catch (error) {
        console.error("Error fetching recent activity:", error);
        return NextResponse.json({ error: "Failed to fetch recent activity", message: error }, { status: 500 });
    }
}
