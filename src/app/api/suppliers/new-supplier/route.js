import { createConnection } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(req) {
  const body = await req.json();
  const { 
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

    const [existingSupplier] = await connection.query(
      "SELECT * FROM suppliers WHERE name = ?", 
      [name]
    );

    if (existingSupplier.length > 0) {
      return NextResponse.json({ error: "Supplier already exists" }, { status: 400 });
    }

    await connection.query(
      "INSERT INTO suppliers (name, location) VALUES (?, ?)", 
      [name, location]
    );

    await connection.commit();
    connection.release();
    return NextResponse.json({ message: "Supplier added successfully" }, { status: 201 });
  } catch (error) {
    console.error("Error adding supplier:", error);
    if (connection) {
      await connection.rollback();
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}