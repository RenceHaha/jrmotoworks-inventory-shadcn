import { createConnection } from '@/lib/db';
import { NextResponse } from 'next/server';
import { getSessionUser, getInventoryUserId } from "@/lib/auth";

export async function POST(req) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const inventoryUserId = getInventoryUserId(sessionUser);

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
      'SELECT p.name as productName FROM products p JOIN product_variants pv ON p.id = pv.product_id WHERE pv.id = ?',
      [id]
    );

    await connection.query(
      'UPDATE product_variants SET is_active = 0 WHERE id = ?',
      [id]
    );

    const activityRecord = {
      action: 'remove_variant',
      variant_id: id,
      product_name: product[0]?.productName || 'Unknown',
      actor_id: sessionUser.userId,
      actor_name: sessionUser.username
    };

    await connection.query(
      'INSERT INTO activity_history (record, user_id) VALUES (?, ?)',
      [JSON.stringify(activityRecord), inventoryUserId]
    );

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