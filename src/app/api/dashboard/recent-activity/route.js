import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const connection = await createConnection();
    
    const [history] = await connection.query(
        'SELECT * FROM action_history WHERE DATE(date) = CURDATE() ORDER BY date DESC'
    )
    connection.release();
    return NextResponse.json(history);
  } catch (error) {
    await connection.rollback();
    console.error("Error fetching history:", error);
    return NextResponse.json({ error: "Failed to fetch history", message: error }, { status: 500 });
  }
}
