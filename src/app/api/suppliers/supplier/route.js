import { createConnection } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(req) {
    const body = await req.json();
    const { supplierId } = body;
    try{
        const connection = await createConnection();
        const [rows] = await connection.query(`SELECT * FROM suppliers WHERE id = ?`, [supplierId]);
        connection.release();
        return NextResponse.json(rows);
    }catch(error){
        console.error("Error fetching suppliers:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
