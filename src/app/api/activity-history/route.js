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
      'SELECT * FROM activity_history WHERE user_id = ? ORDER BY id DESC',
      [inventoryUserId]
    );

    const records = rows.map(row => {
      try {
        return {
          ...row,
          record: JSON.parse(row.record)
        }
      } catch {
        return {
          ...row,
          record: {}
        }
      }
    });
    connection.release();
    return NextResponse.json(records);
  } catch (error) {
    console.error("Error fetching activity history:", error);
    return NextResponse.json({ error: "Failed to fetch activity history" }, { status: 500 });
  }
}