import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const connection = await createConnection();
    const [rows] = await connection.query("SELECT name as value, name as label FROM suppliers");
    connection.release();
    return NextResponse.json(rows)
  } catch (error) {
    console.error("Error fetching suppliers:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}