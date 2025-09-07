import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        const connection = await createConnection();
        const [rows] = await connection.query("SELECT * FROM brand");
        connection.release();
        return NextResponse.json(rows);
    } catch (error) {
        console.error("Error fetching brands:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}