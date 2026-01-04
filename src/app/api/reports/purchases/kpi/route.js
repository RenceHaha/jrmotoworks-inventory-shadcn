import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const connection = await createConnection();

    const [kpi] = await connection.query(
      `SELECT
            (SELECT SUM(quantity) FROM stock_log) AS units_bought,
            (SELECT COUNT(DISTINCT(pv.product_id)) FROM stock_log sl JOIN product_variants pv ON pv.id = sl.variant_id) AS products,
            (SELECT 
                COALESCE(SUM(CASE WHEN pv.qty_per_box IS NOT NULL THEN pv.unit_price / pv.qty_per_box ELSE pv.unit_price END * stl.quantity), 0)
            FROM stock_log stl
            JOIN product_variants pv ON stl.variant_id = pv.id
            JOIN products p ON p.id = pv.product_id) AS total_purchases`
    )
    connection.release();
    return NextResponse.json({
      units_bought: kpi[0].units_bought | 0,
      total_purchases: kpi[0].total_purchases | 0,
      products: kpi[0].products | 0
    });

  } catch (error) {
    console.error("Error fetching recent activity:", error);
    return NextResponse.json({ error: "Failed to fetch recent activity", message: error }, { status: 500 });
  }
}
