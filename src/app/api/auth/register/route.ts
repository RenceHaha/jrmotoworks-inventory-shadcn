import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
    try {
        const { username, password, role } = await request.json();

        // Validate required fields
        if (!username || !password) {
            return NextResponse.json(
                { error: "Username and password are required" },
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

        // Check if username already exists
        const [existingUsers] = await connection.query(
            "SELECT id FROM users WHERE username = ?",
            [username]
        ) as [Array<{ id: number }>, unknown];

        if (existingUsers.length > 0) {
            return NextResponse.json(
                { error: "Username already exists" },
                { status: 409 }
            );
        }

        // Hash the password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Insert new user
        const userRole = role || "staff"; // Default role is staff
        const [result] = await connection.query(
            "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
            [username, hashedPassword, userRole]
        ) as [{ insertId: number }, unknown];

        return NextResponse.json({
            success: true,
            user: {
                id: result.insertId,
                username,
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
