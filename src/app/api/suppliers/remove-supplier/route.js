import { createConnection } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(req) {
  const body = await req.json();
  const {
    id
  } = body;

  let connection;
  try {
    connection = await createConnection();
    await connection.beginTransaction();

    if (!id) {
      return NextResponse.json({ error: "Supplier id is required" }, { status: 400 });
    }

    await connection.query(
      "DELETE FROM suppliers WHERE id = ?", [id]
    );

    await connection.commit();
    
    return NextResponse.json({ message: "Supplier removed successfully" }, { status: 201 });
  } catch (error) {
    console.error("Error removing supplier:", error);
    if (connection) {
      await connection.rollback();
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}