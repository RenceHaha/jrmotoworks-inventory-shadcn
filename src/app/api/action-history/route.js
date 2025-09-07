import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const connection = await createConnection();
    
    const [history] = await connection.query(
        'SELECT * FROM action_history ORDER BY date DESC'
    )
    connection.release();
    return NextResponse.json(history);

  } catch (error) {
    console.error("Error fetching recent activity:", error);
    return NextResponse.json({ error: "Failed to fetch recent activity", message: error }, { status: 500 });
  }
}
