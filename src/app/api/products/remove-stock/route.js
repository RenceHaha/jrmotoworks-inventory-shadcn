import { createConnection } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(req) {
  const body = await req.json();
  const {
    id,
    removeQuantity,
  } = body;

  let connection;
  try {
    connection = await createConnection();
    await connection.beginTransaction();

    if (!id) {
      return NextResponse.json({ error: "Variant id is required" }, { status: 400 });
    }

    if (!removeQuantity) {
      return NextResponse.json({ error: "Number of qty to removed is required" }, { status: 400 });
    }

    const [currentStock] = await connection.query(`
      SELECT cs.variant_id, cs.stock, p.name as productName
      FROM current_stock cs 
      LEFT JOIN product_variants pv ON cs.variant_id = pv.id 
      LEFT JOIN products p ON pv.product_id = p.id
      WHERE cs.variant_id = ?`,
      [id]
    )

    if (currentStock[0].stock >= removeQuantity) {
      await connection.query(
        `INSERT INTO remove_log (variant_id, removed_qty) VALUES (?,?)`,
        [id, removeQuantity]
      )
    } else {
      return NextResponse.json({ message: "You can't remove a number of stock greater than the stock level" }, { status: 500 })
    }

    const activityRecord = {
      action: 'remove_stock',
      variant_id: id,
      product_name: currentStock[0].productName,
      quantity_removed: removeQuantity
    };

    await connection.query(
      'INSERT INTO activity_history (record) VALUES (?)',
      [JSON.stringify(activityRecord)]
    );

    await connection.commit();
    connection.release();
    return NextResponse.json({ message: `${removeQuantity} stocks removed successfully` }, { status: 201 });

  } catch (error) {
    console.error("Error removing product:", error);
    if (connection) {
      await connection.rollback();
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}