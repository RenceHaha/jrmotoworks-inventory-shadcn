import { createConnection } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(req) {
  const body = await req.json();
  const {
    supplierId,
    name, 
    location
  } = body;

  let connection;
  try {
    connection = await createConnection();
    await connection.beginTransaction();

    if (!name) {
      return NextResponse.json({ error: "Supplier name is required" }, { status: 400 });
    }

    await connection.query(
      "UPDATE suppliers SET name = ?, location = ? WHERE id = ?", 
      [name, location, supplierId]
    );

    await connection.commit();
    connection.release();
    return NextResponse.json({ message: "Supplier updated successfully" }, { status: 201 });
  } catch (error) {
    console.error("Error adding supplier:", error);
    if (connection) {
      await connection.rollback();
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}