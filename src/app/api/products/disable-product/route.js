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
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }

    const [product] = await connection.query(
      'SELECT name as productName FROM products WHERE id = ?',
      [id]
    )

    await connection.query(
      'UPDATE products SET is_active = 0 WHERE id = ?',
      [id]
    );

    await connection.query(
      'INSERT INTO action_history(description, type) VALUES (?, ?)',
      [`${product[0].productName} was disabled.`, 'disable_product']
    )

    await connection.commit();
    connection.release();
    return NextResponse.json({ message: "Product disabled successfully" }, { status: 201 });
  } catch (error) {
    console.error("Error disabling product:", error);
    if (connection) {
      await connection.rollback();
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}