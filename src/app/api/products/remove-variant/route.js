import { createConnection } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(req) {
  const body = await req.json();
  const {
    id,
  } = body;

  let connection;
  try {
    connection = await createConnection();
    await connection.beginTransaction();

    if (!id) {
      return NextResponse.json({ error: "Product variant id is required" }, { status: 400 });
    }

    const [product] = await connection.query(
      `SELECT 
        p.name as productName,
        IFNULL(s.name, 'Unknown') as supplierName,
        pv.selling_price,
        pv.unit_price,
        cs.stock
      FROM product_variants pv
      LEFT JOIN products p ON pv.product_id = p.id
      LEFT JOIN suppliers s ON pv.supplier_id = s.id
      LEFT JOIN current_stock cs ON cs.variant_id = pv.id
      WHERE pv.id = ?`,
      [id]
    )

    const {
      productName,
      supplierName,
      selling_price,
      unit_price,
      stock
    } = product[0]

    await connection.query(
      'UPDATE product_variants SET is_active = 0 WHERE id = ?',
      [id]
    );

    await connection.query(
      'INSERT INTO action_history(description, type) VALUES (?, ?)',
      [`An entry for the product ${productName} was removed from the system. It had a unit price of ₱${unit_price}, a selling price of ₱${selling_price}, and a total stock of ${stock}${supplierName ? ` supplied by ${supplierName}` : ''}.`, 'remove_product_entry']
    )

    await connection.commit();
    
    return NextResponse.json({ message: "Product removed successfully" }, { status: 201 });
  } catch (error) {
    console.error("Error removing product:", error);
    if (connection) {
      await connection.rollback();
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}