import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
    try {
        const { username, password } = await request.json();

        if (!username || !password) {
            return NextResponse.json(
                { error: "Username and password are required" },
                { status: 400 }
            );
        }

        const connection = await createConnection();
        const [rows] = await connection.query(
            `SELECT id, username, email, role, password, profile_image, parent_id, is_active 
       FROM users WHERE username = ?`,
            [username]
        ) as [Array<{
            id: number;
            username: string;
            email: string | null;
            role: string;
            password: string;
            profile_image: string | null;
            parent_id: number | null;
            is_active: number | null;
        }>, unknown];

        if (rows.length === 0) {
            return NextResponse.json(
                { error: "Invalid username or password" },
                { status: 401 }
            );
        }

        const user = rows[0];

        // Check if user is active
        if (user.is_active === 0) {
            return NextResponse.json(
                { error: "Your account has been deactivated. Please contact your manager." },
                { status: 403 }
            );
        }

        // Compare password with bcrypt
        const isValidPassword = await bcrypt.compare(password, user.password);

        if (!isValidPassword) {
            return NextResponse.json(
                { error: "Invalid username or password" },
                { status: 401 }
            );
        }

        // For staff users, the inventoryUserId is their parent's (manager's) ID
        // This allows staff to access the manager's inventory data
        const inventoryUserId = user.role === "staff" && user.parent_id
            ? user.parent_id
            : user.id;

        // Create session data with all user info
        const sessionData = {
            userId: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            profileImage: user.profile_image,
            parentId: user.parent_id,
            inventoryUserId: inventoryUserId, // Use this for data queries
        };

        // Set session cookie
        const cookieStore = await cookies();
        cookieStore.set("session", JSON.stringify(sessionData), {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24 * 7, // 1 week
            path: "/",
        });

        return NextResponse.json({
            success: true,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role,
                profileImage: user.profile_image,
            },
        });
    } catch (error) {
        console.error("Login error:", error);
        return NextResponse.json(
            { error: "An error occurred during login" },
            { status: 500 }
        );
    }
}
