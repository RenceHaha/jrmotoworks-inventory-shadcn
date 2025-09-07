import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const connection = await createConnection();
    const [rows] = await connection.query(`
    SELECT
      pv.id AS id,
      p.name AS product,
      p.model,
      p.category,
      b.name AS brand,
      p.qty_per_box AS qtyPerBox,
      s.name AS supplier,
      pv.unit_price AS unit,
      pv.selling_price AS selling,
      cs.stock,
      (pv.selling_price * cs.stock) AS value
    FROM products p
    LEFT JOIN product_variants pv ON p.id = pv.product_id
    LEFT JOIN brands b ON p.brand_id = b.id
    LEFT JOIN suppliers s ON pv.supplier_id = s.id
    LEFT JOIN current_stock cs ON pv.id = cs.variant_id
    WHERE pv.is_active <> 0 AND p.is_active <> 0 AND 
    (cs.stock <= 10 AND p.category = 'Oils') OR 
    (cs.stock <= 5 AND p.category = 'Parts')
    `, [process.env.NEXT_PUBLIC_OIL_LOW_STOCK, process.env.NEXT_PUBLIC_PARTS_LOW_STOCK]);
    connection.release();
    return NextResponse.json(rows);
  } catch (error) {
    console.error("Error fetching low stock products:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}