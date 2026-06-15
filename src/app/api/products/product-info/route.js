import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const connection = await createConnection();
    const body = await req.json();
    const { id } = body;
    const [rows] = await connection.query(`
        SELECT
            p.name as productName,
            IFNULL(p.model, '') as model,
            IFNULL(b.name, '') as brand,
            p.category,
            IFNULL(description, '') as description,
            IFNULL(qty_per_box, '') as quantityPerBox,
            IFNULL(other_terms, '') as otherTerms,
            IFNULL(p.stock_type, 'counted') as stockType,
            IFNULL(p.unit_of_measure, 'pcs') as unitOfMeasure
        FROM products p
        LEFT JOIN brands b ON p.brand_id = b.id
        WHERE p.id = ?
        `, [id]);
    connection.release();
    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}