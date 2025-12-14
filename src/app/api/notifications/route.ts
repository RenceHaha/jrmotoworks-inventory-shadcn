import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";

export const dynamic = 'force-dynamic';

// GET - Fetch notifications for the logged-in manager (with activity_history data)
export async function GET(request: Request) {
    try {
        const sessionUser = await getSessionUser();
        if (!sessionUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Only managers can see notifications
        if (sessionUser.role !== "manager") {
            return NextResponse.json({ notifications: [], unreadCount: 0 });
        }

        const { searchParams } = new URL(request.url);
        const filter = searchParams.get("filter") || "all"; // 'all' or 'unread'

        const connection = await createConnection();

        let query = `
            SELECT 
                n.id, 
                n.type, 
                n.is_read, 
                n.created_at,
                n.activity_id,
                ah.record
            FROM notifications n
            LEFT JOIN activity_history ah ON n.activity_id = ah.id
            WHERE n.user_id = ?
        `;

        if (filter === "unread") {
            query += " AND n.is_read = 0";
        }

        query += " ORDER BY n.created_at DESC LIMIT 50";

        const [notifications] = await connection.query(query, [sessionUser.userId]);

        // Get unread count
        const [countResult] = await connection.query(
            "SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0",
            [sessionUser.userId]
        ) as [Array<{ count: number }>, unknown];

        connection.release();

        return NextResponse.json({
            notifications,
            unreadCount: countResult[0]?.count || 0,
        });
    } catch (error) {
        console.error("Error fetching notifications:", error);
        return NextResponse.json({ error: "Failed to fetch notifications" }, { status: 500 });
    }
}

// PUT - Mark notifications as read
export async function PUT(request: Request) {
    try {
        const sessionUser = await getSessionUser();
        if (!sessionUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        if (sessionUser.role !== "manager") {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const body = await request.json();
        const { notificationId, markAll } = body;

        const connection = await createConnection();

        if (markAll) {
            // Mark all notifications as read
            await connection.query(
                "UPDATE notifications SET is_read = 1 WHERE user_id = ?",
                [sessionUser.userId]
            );
        } else if (notificationId) {
            // Mark specific notification as read
            await connection.query(
                "UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?",
                [notificationId, sessionUser.userId]
            );
        }

        connection.release();
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error updating notifications:", error);
        return NextResponse.json({ error: "Failed to update notifications" }, { status: 500 });
    }
}
