import { createConnection } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(req) {
  const body = await req.json();
  const {
    supplierId
  } = body;

  let connection;
  try {
    connection = await createConnection();
    await connection.beginTransaction();

    if (!supplierId) {
      return NextResponse.json({ error: "supplierId is required" }, { status: 400 });
    }

    await connection.query(
      "DELETE FROM suppliers WHERE id = ?", [supplierId]
    );

    await connection.commit();
    connection.release();
    return NextResponse.json({ message: "Supplier removed successfully" }, { status: 201 });
  } catch (error) {
    console.error("Error removing supplier:", error);
    if (connection) {
      await connection.rollback();
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}