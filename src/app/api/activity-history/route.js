import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const connection = await createConnection();
    const [rows] = await connection.query('SELECT * FROM activity_history ORDER BY id DESC');
    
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