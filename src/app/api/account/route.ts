import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/auth";
import bcrypt from "bcryptjs";

// Get current user's account info
export async function GET() {
    try {
        const sessionUser = await getSessionUser();
        if (!sessionUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const connection = await createConnection();
        const [rows] = await connection.query(
            "SELECT id, username, email, role, profile_image, created_at FROM users WHERE id = ?",
            [sessionUser.userId]
        ) as [Array<{
            id: number;
            username: string;
            email: string | null;
            role: string;
            profile_image: string | null;
            created_at: string;
        }>, unknown];

        if (rows.length === 0) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        const user = rows[0];
        return NextResponse.json({
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            profileImage: user.profile_image,
            createdAt: user.created_at,
        });
    } catch (error) {
        console.error("Error fetching account:", error);
        return NextResponse.json(
            { error: "Failed to fetch account info" },
            { status: 500 }
        );
    }
}

// Update current user's account info
export async function PUT(request: Request) {
    try {
        const sessionUser = await getSessionUser();
        if (!sessionUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { username, email, currentPassword, newPassword } = await request.json();

        const connection = await createConnection();

        // Build update query dynamically
        const updates: string[] = [];
        const values: (string | number)[] = [];

        if (username) {
            // Check if username is taken by another user
            const [existing] = await connection.query(
                "SELECT id FROM users WHERE username = ? AND id != ?",
                [username, sessionUser.userId]
            ) as [Array<{ id: number }>, unknown];

            if (existing.length > 0) {
                return NextResponse.json(
                    { error: "Username is already taken" },
                    { status: 409 }
                );
            }
            updates.push("username = ?");
            values.push(username);
        }

        if (email) {
            // Validate email format
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                return NextResponse.json(
                    { error: "Invalid email format" },
                    { status: 400 }
                );
            }

            // Check if email is taken by another user
            const [existing] = await connection.query(
                "SELECT id FROM users WHERE email = ? AND id != ?",
                [email, sessionUser.userId]
            ) as [Array<{ id: number }>, unknown];

            if (existing.length > 0) {
                return NextResponse.json(
                    { error: "Email is already taken" },
                    { status: 409 }
                );
            }
            updates.push("email = ?");
            values.push(email);
        }

        // Handle password change
        if (newPassword) {
            if (!currentPassword) {
                return NextResponse.json(
                    { error: "Current password is required to change password" },
                    { status: 400 }
                );
            }

            // Verify current password
            const [userRows] = await connection.query(
                "SELECT password FROM users WHERE id = ?",
                [sessionUser.userId]
            ) as [Array<{ password: string }>, unknown];

            if (userRows.length === 0) {
                return NextResponse.json({ error: "User not found" }, { status: 404 });
            }

            const isValid = await bcrypt.compare(currentPassword, userRows[0].password);
            if (!isValid) {
                return NextResponse.json(
                    { error: "Current password is incorrect" },
                    { status: 401 }
                );
            }

            if (newPassword.length < 6) {
                return NextResponse.json(
                    { error: "New password must be at least 6 characters" },
                    { status: 400 }
                );
            }

            const hashedPassword = await bcrypt.hash(newPassword, 10);
            updates.push("password = ?");
            values.push(hashedPassword);
        }

        if (updates.length === 0) {
            return NextResponse.json(
                { error: "No fields to update" },
                { status: 400 }
            );
        }

        // Execute update
        values.push(sessionUser.userId);
        await connection.query(
            `UPDATE users SET ${updates.join(", ")} WHERE id = ?`,
            values
        );

        // Update session cookie if username changed
        if (username) {
            const cookieStore = await cookies();
            const newSessionData = {
                ...sessionUser,
                username,
            };
            cookieStore.set("session", JSON.stringify(newSessionData), {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                maxAge: 60 * 60 * 24 * 7,
                path: "/",
            });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error updating account:", error);
        return NextResponse.json(
            { error: "Failed to update account" },
            { status: 500 }
        );
    }
}
