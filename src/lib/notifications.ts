import { createConnection } from "@/lib/db";

// Queue a Telegram notification for later delivery (when offline)
async function queueTelegramNotification(
    managerId: number,
    chatId: string,
    title: string,
    message: string,
    actorName: string
) {
    try {
        const connection = await createConnection();
        await connection.query(
            `INSERT INTO telegram_queue (user_id, chat_id, title, message, actor_name) 
             VALUES (?, ?, ?, ?, ?)`,
            [managerId, chatId, title, message, actorName]
        );
        connection.release();
    } catch (error) {
        console.error("Error queuing Telegram notification:", error);
    }
}

// Try to send a single Telegram message, returns true if successful
async function trySendTelegramMessage(
    botToken: string,
    chatId: string,
    title: string,
    message: string,
    actorName: string
): Promise<boolean> {
    try {
        const telegramMessage = `🔔 *${title}*\n\n${message}${actorName ? `\n\n👤 By: ${actorName}` : ""}`;

        const response = await fetch(
            `https://api.telegram.org/bot${botToken}/sendMessage`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    chat_id: chatId,
                    text: telegramMessage,
                    parse_mode: "Markdown",
                }),
            }
        );

        const result = await response.json();
        return result.ok === true;
    } catch {
        // Network error - likely offline
        return false;
    }
}

// Process any pending notifications in the queue
async function processPendingNotifications() {
    try {
        const botToken = process.env.TELEGRAM_BOT_TOKEN;
        if (!botToken) return;

        const connection = await createConnection();

        // Get pending notifications (limit 10 at a time)
        const [pending] = await connection.query(
            `SELECT id, chat_id, title, message, actor_name 
             FROM telegram_queue 
             WHERE status = 'pending' 
             ORDER BY created_at ASC 
             LIMIT 10`
        );

        for (const item of pending as { id: number; chat_id: string; title: string; message: string; actor_name: string }[]) {
            const success = await trySendTelegramMessage(
                botToken,
                item.chat_id,
                item.title,
                item.message,
                item.actor_name
            );

            if (success) {
                // Remove from queue
                await connection.query(
                    "DELETE FROM telegram_queue WHERE id = ?",
                    [item.id]
                );
            } else {
                // Connection still down, stop trying
                break;
            }
        }

        connection.release();
    } catch (error) {
        console.error("Error processing pending notifications:", error);
    }
}

// Helper function to send Telegram notification (with offline queue support)
async function sendTelegramNotification(
    managerId: number,
    title: string,
    message: string,
    actorName: string
) {
    try {
        const botToken = process.env.TELEGRAM_BOT_TOKEN;
        console.log("[Telegram] Bot token configured:", !!botToken);

        if (!botToken) {
            console.log("[Telegram] Skipping - no bot token");
            return; // Bot token not configured
        }

        const connection = await createConnection();
        const [rows] = await connection.query(
            "SELECT telegram_chat_id, telegram_enabled FROM users WHERE id = ?",
            [managerId]
        );
        connection.release();

        const user = (rows as { telegram_chat_id?: string; telegram_enabled?: number }[])[0];
        console.log("[Telegram] User settings:", {
            managerId,
            chat_id: user?.telegram_chat_id,
            enabled: user?.telegram_enabled
        });
        if (!user?.telegram_enabled || !user?.telegram_chat_id) {
            return; // Telegram not configured for this user
        }

        // Try to send immediately
        const success = await trySendTelegramMessage(
            botToken,
            user.telegram_chat_id,
            title,
            message,
            actorName
        );

        if (!success) {
            // Failed (likely offline) - queue for later
            await queueTelegramNotification(
                managerId,
                user.telegram_chat_id,
                title,
                message,
                actorName
            );
        } else {
            // Success - try to process any pending messages too
            await processPendingNotifications();
        }
    } catch (error) {
        console.error("Error sending Telegram notification:", error);
    }
}

// Helper function to create a notification for a manager (linked to activity_history)
// Actor info is now stored in the activity record JSON, so we don't need it here
export async function createNotification(
    managerId: number,
    type: string,
    activityId: number,
    telegramMessage: string
) {
    try {
        const connection = await createConnection();

        // Insert notification (actor_name removed - use activity record instead)
        await connection.query(
            `INSERT INTO notifications (user_id, type, activity_id) 
             VALUES (?, ?, ?)`,
            [managerId, type, activityId]
        );
        connection.release();

        // Also send Telegram notification (with offline queue support)
        const title = type === 'sale' ? '🛒 Sale Completed' : '📢 Notification';
        await sendTelegramNotification(managerId, title, telegramMessage, '');
    } catch (error) {
        console.error("Error creating notification:", error);
    }
}
