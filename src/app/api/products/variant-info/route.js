import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const connection = await createConnection();
    const body = await req.json();
    const { id } = body;
    const [rows] = await connection.query(`
        SELECT
			      pv.id as variant_id,
            p.name as productName,
            p.model as model,
            b.name as brand,
            p.category,
            s.name as supplier,
            IFNULL(description, '') as description,
            IFNULL(pv.qty_per_box, 0) as quantityPerBox,
            IFNULL(other_terms, '') as otherTerms,
            IFNULL(pv.selling_price, 0) as sellingPrice,
            IFNULL(pv.unit_price, 0) as unitPrice
        FROM product_variants pv
        LEFT JOIN products p ON pv.product_id = p.id
        LEFT JOIN brands b ON pv.brand_id = b.id
        LEFT JOIN suppliers s ON pv.supplier_id = s.id
        WHERE pv.id = ?
        `, [id]);
    connection.release();
    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}