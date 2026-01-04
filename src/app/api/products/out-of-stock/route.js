import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSessionUser, getInventoryUserId } from "@/lib/auth";

export const dynamic = 'force-dynamic';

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
      pv.id AS id,
      p.name AS product,
      p.model,
      p.category,
      b.name AS brand,
      pv.qty_per_box AS qtyPerBox,
      s.name AS supplier,
      pv.unit_price AS unit,
      pv.selling_price AS selling,
      cs.stock,
      (pv.selling_price * cs.stock) AS value
    FROM products p
    LEFT JOIN product_variants pv ON p.id = pv.product_id
    LEFT JOIN brands b ON pv.brand_id = b.id
    LEFT JOIN suppliers s ON pv.supplier_id = s.id
    LEFT JOIN current_stock cs ON pv.id = cs.variant_id
    WHERE pv.is_active <> 0 AND p.is_active <> 0 AND p.user_id = ? AND
    (cs.stock IS NULL OR cs.stock <= 0)
    `, [inventoryUserId]);
    connection.release();
    return NextResponse.json(rows);
  } catch (error) {
    console.error("Error fetching out of stock products:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}