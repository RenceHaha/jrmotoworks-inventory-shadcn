import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import bcrypt from "bcryptjs";

interface StaffUser {
    id: number;
    username: string;
    email: string | null;
    role: string;
    is_active: number;
    profile_image: string | null;
    created_at: string;
}

// GET - Fetch all staff accounts for the logged-in manager
export async function GET() {
    try {
        const sessionUser = await getSessionUser();
        if (!sessionUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        if (sessionUser.role !== "manager") {
            return NextResponse.json({ error: "Only managers can view staff" }, { status: 403 });
        }

        const connection = await createConnection();
        const [rows] = await connection.query(
            `SELECT id, username, email, role, is_active, profile_image, created_at 
       FROM users 
       WHERE parent_id = ? 
       ORDER BY created_at DESC`,
            [sessionUser.userId]
        ) as [StaffUser[], unknown];

        return NextResponse.json({ staff: rows });
    } catch (error) {
        console.error("Error fetching staff:", error);
        return NextResponse.json({ error: "Failed to fetch staff" }, { status: 500 });
    }
}

// POST - Create a new staff account
export async function POST(request: Request) {
    try {
        const sessionUser = await getSessionUser();
        if (!sessionUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        if (sessionUser.role !== "manager") {
            return NextResponse.json({ error: "Only managers can create staff" }, { status: 403 });
        }

        const { username, email, password } = await request.json();

        if (!username || !password) {
            return NextResponse.json(
                { error: "Username and password are required" },
                { status: 400 }
            );
        }

        if (username.length < 3) {
            return NextResponse.json(
                { error: "Username must be at least 3 characters" },
                { status: 400 }
            );
        }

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

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create staff user with parent_id linking to the manager
        const [result] = await connection.query(
            `INSERT INTO users (username, email, password, role, parent_id, is_active) 
       VALUES (?, ?, ?, 'staff', ?, 1)`,
            [username, email || null, hashedPassword, sessionUser.userId]
        ) as [{ insertId: number }, unknown];

        return NextResponse.json({
            success: true,
            staff: {
                id: result.insertId,
                username,
                email,
                role: "staff",
            },
        });
    } catch (error) {
        console.error("Error creating staff:", error);
        return NextResponse.json({ error: "Failed to create staff" }, { status: 500 });
    }
}

// PUT - Update a staff account
export async function PUT(request: Request) {
    try {
        const sessionUser = await getSessionUser();
        if (!sessionUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        if (sessionUser.role !== "manager") {
            return NextResponse.json({ error: "Only managers can edit staff" }, { status: 403 });
        }

        const { id, username, email, password, is_active } = await request.json();

        if (!id) {
            return NextResponse.json({ error: "Staff ID is required" }, { status: 400 });
        }

        const connection = await createConnection();

        // Verify the staff belongs to this manager
        const [staffRows] = await connection.query(
            "SELECT id FROM users WHERE id = ? AND parent_id = ?",
            [id, sessionUser.userId]
        ) as [Array<{ id: number }>, unknown];

        if (staffRows.length === 0) {
            return NextResponse.json({ error: "Staff not found" }, { status: 404 });
        }

        // Build update query
        const updates: string[] = [];
        const values: (string | number | null)[] = [];

        if (username) {
            // Check if username is taken by another user
            const [existing] = await connection.query(
                "SELECT id FROM users WHERE username = ? AND id != ?",
                [username, id]
            ) as [Array<{ id: number }>, unknown];

            if (existing.length > 0) {
                return NextResponse.json({ error: "Username is already taken" }, { status: 409 });
            }
            updates.push("username = ?");
            values.push(username);
        }

        if (email !== undefined) {
            updates.push("email = ?");
            values.push(email || null);
        }

        if (password) {
            if (password.length < 6) {
                return NextResponse.json(
                    { error: "Password must be at least 6 characters" },
                    { status: 400 }
                );
            }
            const hashedPassword = await bcrypt.hash(password, 10);
            updates.push("password = ?");
            values.push(hashedPassword);
        }

        if (is_active !== undefined) {
            updates.push("is_active = ?");
            values.push(is_active ? 1 : 0);
        }

        if (updates.length === 0) {
            return NextResponse.json({ error: "No fields to update" }, { status: 400 });
        }

        values.push(id);
        await connection.query(
            `UPDATE users SET ${updates.join(", ")} WHERE id = ?`,
            values
        );

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error updating staff:", error);
        return NextResponse.json({ error: "Failed to update staff" }, { status: 500 });
    }
}

// DELETE - Soft delete (deactivate) a staff account
export async function DELETE(request: Request) {
    try {
        const sessionUser = await getSessionUser();
        if (!sessionUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        if (sessionUser.role !== "manager") {
            return NextResponse.json({ error: "Only managers can remove staff" }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json({ error: "Staff ID is required" }, { status: 400 });
        }

        const connection = await createConnection();

        // Verify the staff belongs to this manager
        const [staffRows] = await connection.query(
            "SELECT id FROM users WHERE id = ? AND parent_id = ?",
            [id, sessionUser.userId]
        ) as [Array<{ id: number }>, unknown];

        if (staffRows.length === 0) {
            return NextResponse.json({ error: "Staff not found" }, { status: 404 });
        }

        // Soft delete by setting is_active to 0
        await connection.query(
            "UPDATE users SET is_active = 0 WHERE id = ?",
            [id]
        );

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error removing staff:", error);
        return NextResponse.json({ error: "Failed to remove staff" }, { status: 500 });
    }
}
