import { createConnection } from '@/lib/db';
import { NextResponse } from 'next/server';
import { getSessionUser, getInventoryUserId } from "@/lib/auth";

export async function POST(req) {
  // Get the logged-in user's inventory user ID
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const inventoryUserId = getInventoryUserId(sessionUser);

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

    // Check for existing supplier with same name for this user
    const [existingSupplier] = await connection.query(
      "SELECT * FROM suppliers WHERE name = ? AND user_id = ?",
      [name, inventoryUserId]
    );

    if (existingSupplier.length > 0) {
      return NextResponse.json({ error: "Supplier already exists" }, { status: 400 });
    }

    // Insert supplier with user_id
    await connection.query(
      "INSERT INTO suppliers (name, location, user_id) VALUES (?, ?, ?)",
      [name, location, inventoryUserId]
    );

    await connection.commit();
    connection.release();
    return NextResponse.json({ message: "Supplier added successfully" }, { status: 201 });
  } catch (error) {
    console.error("Error adding supplier:", error);
    if (connection) {
      await connection.rollback();
      connection.release();
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}