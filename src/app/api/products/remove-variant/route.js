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

    await connection.query(
      'UPDATE product_variants SET is_active = 0 WHERE id = ?',
      [id]
    );

    await connection.query(
      'INSERT INTO action_history(description, type) VALUES (?, ?)',
      [`A variant was removed from the system`, 'remove_product_entry']
    )

    await connection.commit();
    connection.release();
    return NextResponse.json({ message: "Product removed successfully" }, { status: 201 });
  } catch (error) {
    console.error("Error removing product:", error);
    if (connection) {
      await connection.rollback();
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}