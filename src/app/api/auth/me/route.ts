import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET() {
    try {
        const cookieStore = await cookies();
        const session = cookieStore.get("session");

        if (!session) {
            return NextResponse.json({ user: null });
        }

        const sessionData = JSON.parse(session.value);
        return NextResponse.json({ user: sessionData });
    } catch (error) {
        console.error("Session check error:", error);
        return NextResponse.json({ user: null });
    }
}
