import { NextRequest, NextResponse } from "next/server";
import { createConnection } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

// GET - Fetch Telegram settings for the logged-in manager
export async function GET() {
    try {
        const sessionUser = await getSessionUser();
        if (!sessionUser || sessionUser.role !== "manager") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const connection = await createConnection();
        const [rows] = await connection.query(
            "SELECT telegram_chat_id, telegram_enabled, email FROM users WHERE id = ?",
            [sessionUser.userId]
        );
        connection.release();

        const user = (rows as { telegram_chat_id?: string; telegram_enabled?: number; email?: string }[])[0];
        const botTokenConfigured = !!process.env.TELEGRAM_BOT_TOKEN;

        return NextResponse.json({
            telegram_chat_id: user?.telegram_chat_id || "",
            telegram_enabled: user?.telegram_enabled === 1,
            bot_token_configured: botTokenConfigured,
            email: user?.email || "",
        });
    } catch (error) {
        console.error("Error fetching Telegram settings:", error);
        return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
    }
}

// POST - Save Telegram settings
export async function POST(req: NextRequest) {
    try {
        const sessionUser = await getSessionUser();
        if (!sessionUser || sessionUser.role !== "manager") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { telegram_chat_id, telegram_enabled } = body;

        const connection = await createConnection();
        await connection.query(
            `UPDATE users 
             SET telegram_chat_id = ?, telegram_enabled = ? 
             WHERE id = ?`,
            [telegram_chat_id || null, telegram_enabled ? 1 : 0, sessionUser.userId]
        );
        connection.release();

        return NextResponse.json({ success: true, message: "Telegram settings saved" });
    } catch (error) {
        console.error("Error saving Telegram settings:", error);
        return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
    }
}

// PUT - Send a test message
export async function PUT(req: NextRequest) {
    try {
        const sessionUser = await getSessionUser();
        if (!sessionUser || sessionUser.role !== "manager") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const botToken = process.env.TELEGRAM_BOT_TOKEN;
        if (!botToken) {
            return NextResponse.json({ error: "TELEGRAM_BOT_TOKEN not configured in .env" }, { status: 400 });
        }

        const body = await req.json();
        const { telegram_chat_id } = body;

        if (!telegram_chat_id) {
            return NextResponse.json({ error: "Chat ID is required" }, { status: 400 });
        }

        // Send test message via Telegram Bot API
        const message = `🔔 *JR Motoworks Inventory*\n\nTest notification from your inventory system.\n\n✅ Telegram notifications are configured correctly!`;

        const response = await fetch(
            `https://api.telegram.org/bot${botToken}/sendMessage`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    chat_id: telegram_chat_id,
                    text: message,
                    parse_mode: "Markdown",
                }),
            }
        );

        const result = await response.json();

        if (!result.ok) {
            return NextResponse.json({
                error: result.description || "Failed to send test message",
                details: result
            }, { status: 400 });
        }

        return NextResponse.json({ success: true, message: "Test message sent successfully!" });
    } catch (error) {
        console.error("Error sending test message:", error);
        return NextResponse.json({ error: "Failed to send test message" }, { status: 500 });
    }
}

// PATCH - Auto-detect Chat ID by finding user's email in bot messages
export async function PATCH() {
    try {
        const sessionUser = await getSessionUser();
        if (!sessionUser || sessionUser.role !== "manager") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const botToken = process.env.TELEGRAM_BOT_TOKEN;
        if (!botToken) {
            return NextResponse.json({ error: "TELEGRAM_BOT_TOKEN not configured" }, { status: 400 });
        }

        // Get user's email from database
        const connection = await createConnection();
        const [rows] = await connection.query(
            "SELECT email FROM users WHERE id = ?",
            [sessionUser.userId]
        );
        connection.release();

        const user = (rows as { email?: string }[])[0];
        if (!user?.email) {
            return NextResponse.json({ error: "No email found on your account" }, { status: 400 });
        }

        const userEmail = user.email.toLowerCase();

        // Fetch recent updates from Telegram
        const response = await fetch(
            `https://api.telegram.org/bot${botToken}/getUpdates?limit=100`
        );
        const result = await response.json();

        if (!result.ok) {
            return NextResponse.json({ error: "Failed to fetch Telegram updates" }, { status: 400 });
        }

        // Search for the MOST RECENT message containing the user's email
        // (reverse order so users can switch to a new Telegram account)
        const updates = result.result || [];
        for (let i = updates.length - 1; i >= 0; i--) {
            const update = updates[i];
            const message = update.message;
            if (message?.text && message.text.toLowerCase().includes(userEmail)) {
                const chatId = String(message.chat.id);

                // Auto-save the chat ID
                const conn = await createConnection();
                await conn.query(
                    "UPDATE users SET telegram_chat_id = ? WHERE id = ?",
                    [chatId, sessionUser.userId]
                );
                conn.release();

                return NextResponse.json({
                    success: true,
                    chat_id: chatId,
                    message: "Chat ID found and saved!"
                });
            }
        }

        return NextResponse.json({
            error: `No message found containing your email (${userEmail}). Please message the bot with your email address.`,
            email: userEmail
        }, { status: 404 });
    } catch (error) {
        console.error("Error auto-detecting chat ID:", error);
        return NextResponse.json({ error: "Failed to detect chat ID" }, { status: 500 });
    }
}

// DELETE - Unlink Telegram account
export async function DELETE() {
    try {
        const sessionUser = await getSessionUser();
        if (!sessionUser || sessionUser.role !== "manager") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const connection = await createConnection();
        await connection.query(
            `UPDATE users 
             SET telegram_chat_id = NULL, telegram_enabled = 0 
             WHERE id = ?`,
            [sessionUser.userId]
        );
        connection.release();

        return NextResponse.json({ success: true, message: "Telegram unlinked successfully" });
    } catch (error) {
        console.error("Error unlinking Telegram:", error);
        return NextResponse.json({ error: "Failed to unlink Telegram" }, { status: 500 });
    }
}
