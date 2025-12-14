import { createConnection } from '@/lib/db';
import { NextResponse } from 'next/server';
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
        const [rows] = await connection.query(`
            SELECT 
                s.id AS id, 
                s.name AS supplier, 
                IFNULL(s.location, 'N/A') AS location, 
                IFNULL(DATE_FORMAT(MAX(stl.created_at), '%Y %M %D %h:%i %p'), 'No record') AS lastTransaction, 
                COUNT(DISTINCT(pv.product_id)) AS products
            FROM suppliers s
            LEFT JOIN product_variants pv ON pv.supplier_id = s.id
            LEFT JOIN stock_log stl ON stl.variant_id = pv.id
            WHERE s.user_id = ?
            GROUP BY s.id
            `, [inventoryUserId]);
        connection.release();
        return NextResponse.json(rows);
    } catch (error) {
        console.error("Error fetching suppliers:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
