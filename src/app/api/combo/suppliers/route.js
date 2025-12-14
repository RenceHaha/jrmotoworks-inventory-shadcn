import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSessionUser, getInventoryUserId } from "@/lib/auth";

export async function GET() {
  try {
    // Get the logged-in user's inventory user ID
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const inventoryUserId = getInventoryUserId(sessionUser);

    const connection = await createConnection();
    const [rows] = await connection.query(
      "SELECT name as value, name as label FROM suppliers WHERE user_id = ?",
      [inventoryUserId]
    );
    connection.release();
    return NextResponse.json(rows)
  } catch (error) {
    console.error("Error fetching suppliers:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}