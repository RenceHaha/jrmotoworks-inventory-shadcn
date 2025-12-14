import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
    try {
        const { username, email, password, role } = await request.json();

        // Validate required fields
        if (!username || !email || !password) {
            return NextResponse.json(
                { error: "Username, email, and password are required" },
                { status: 400 }
            );
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return NextResponse.json(
                { error: "Please enter a valid email address" },
                { status: 400 }
            );
        }

        // Validate username length
        if (username.length < 3) {
            return NextResponse.json(
                { error: "Username must be at least 3 characters" },
                { status: 400 }
            );
        }

        // Validate password length
        if (password.length < 6) {
            return NextResponse.json(
                { error: "Password must be at least 6 characters" },
                { status: 400 }
            );
        }

        const connection = await createConnection();

        // Check if username or email already exists
        const [existingUsers] = await connection.query(
            "SELECT id FROM users WHERE username = ? OR email = ?",
            [username, email]
        ) as [Array<{ id: number }>, unknown];

        if (existingUsers.length > 0) {
            return NextResponse.json(
                { error: "Username or email already exists" },
                { status: 409 }
            );
        }

        // Hash the password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Insert new user
        const userRole = role || "manager"; // Default role is manager for new accounts
        const [result] = await connection.query(
            "INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)",
            [username, email, hashedPassword, userRole]
        ) as [{ insertId: number }, unknown];

        return NextResponse.json({
            success: true,
            user: {
                id: result.insertId,
                username,
                email,
                role: userRole,
            },
        });
    } catch (error) {
        console.error("Registration error:", error);
        return NextResponse.json(
            { error: "An error occurred during registration" },
            { status: 500 }
        );
    }
}
