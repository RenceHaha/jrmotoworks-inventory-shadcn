import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { createConnection } from "@/lib/db";
import { cookies } from "next/headers";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(request: Request) {
    try {
        const sessionUser = await getSessionUser();
        if (!sessionUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const formData = await request.formData();
        const file = formData.get("avatar") as File | null;

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        // Validate file type
        const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
        if (!allowedTypes.includes(file.type)) {
            return NextResponse.json(
                { error: "Invalid file type. Only JPEG, PNG, WebP, and GIF are allowed." },
                { status: 400 }
            );
        }

        // Validate file size (max 5MB)
        const maxSize = 5 * 1024 * 1024;
        if (file.size > maxSize) {
            return NextResponse.json(
                { error: "File too large. Maximum size is 5MB." },
                { status: 400 }
            );
        }

        // Create avatars directory if it doesn't exist
        const avatarsDir = path.join(process.cwd(), "public", "avatars");
        await mkdir(avatarsDir, { recursive: true });

        // Generate unique filename
        const ext = file.name.split(".").pop() || "jpg";
        const filename = `${sessionUser.userId}-${Date.now()}.${ext}`;
        const filepath = path.join(avatarsDir, filename);

        // Write file to disk
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        await writeFile(filepath, buffer);

        // Update user's profile_image in database
        const profileImagePath = `/avatars/${filename}`;
        const connection = await createConnection();
        await connection.query(
            "UPDATE users SET profile_image = ? WHERE id = ?",
            [profileImagePath, sessionUser.userId]
        );

        // Update session cookie with new profile image
        const cookieStore = await cookies();
        const newSessionData = {
            ...sessionUser,
            profileImage: profileImagePath,
        };
        cookieStore.set("session", JSON.stringify(newSessionData), {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24 * 7,
            path: "/",
        });

        return NextResponse.json({
            success: true,
            profileImage: profileImagePath,
        });
    } catch (error) {
        console.error("Error uploading avatar:", error);
        return NextResponse.json(
            { error: "Failed to upload avatar" },
            { status: 500 }
        );
    }
}
