import { createConnection } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(req) {
  const body = await req.json();
  const {
    variantId,
    quantity
  } = body;

  let connection;
  try {
    connection = await createConnection();
    await connection.beginTransaction();

    if (!variantId) {
      return NextResponse.json({ error: "Variant id is required" }, { status: 400 });
    }
    
    if (!quantity){
      return NextResponse.json({ error: "Number of qty to removed is required"}, { status: 400 });
    }
  
    const [currentStock] = await connection.query(`
      SELECT cs.variant_id, cs.stock, p.name as productName
      FROM current_stock cs 
      LEFT JOIN product_variants pv ON cs.variant_id = pv.id 
      LEFT JOIN products p ON pv.product_id = p.id
      WHERE cs.variant_id = ?`,
      [variantId]
    )

    if(currentStock[0].stock >= quantity){
      await connection.query(
        `INSERT INTO remove_log (variant_id, removed_qty) VALUES (?,?)`,
        [variantId, quantity]
      )
    } else {
      return NextResponse.json({ message: "You can't remove a number of stock greater than the stock level" }, { status: 500 })
    }

    await connection.query(
      'INSERT INTO action_history(description, type) VALUES (?, ?)',
      [`${quantity} unit${quantity > 1 ? 's' : ''} of stock were removed from ${currentStock[0].productName}.`, 'remove_stock']
    )
    
    await connection.commit();

    return NextResponse.json({ message: `${quantity} stocks removed successfully` }, { status: 201 });

  } catch (error) {
    console.error("Error removing product:", error);
    if (connection) {
      await connection.rollback();
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}