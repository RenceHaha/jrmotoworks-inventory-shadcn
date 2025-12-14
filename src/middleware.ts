import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Routes that don't require authentication
const publicRoutes = ["/login", "/register", "/forgot-password", "/reset-password", "/api/auth"];

// Routes that staff can access (staff is limited to POS only)
const staffAllowedRoutes = ["/pos", "/account", "/settings", "/api/pos", "/api/account", "/api/auth"];

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Check if the route is public
    const isPublicRoute = publicRoutes.some(
        (route) => pathname === route || pathname.startsWith(route + "/")
    );

    if (isPublicRoute) {
        return NextResponse.next();
    }

    // Allow static files (avatars, etc.)
    if (pathname.startsWith("/avatars/")) {
        return NextResponse.next();
    }

    // Check for session cookie
    const session = request.cookies.get("session");

    if (!session) {
        // Redirect to login if no session
        const loginUrl = new URL("/login", request.url);
        return NextResponse.redirect(loginUrl);
    }

    try {
        // Validate session data and check role
        const sessionData = JSON.parse(session.value);
        const userRole = sessionData.role;

        // If staff user, check if they're trying to access allowed routes
        if (userRole === "staff") {
            const isAllowedForStaff = staffAllowedRoutes.some(
                (route) => pathname === route || pathname.startsWith(route + "/")
            );

            if (!isAllowedForStaff) {
                // Redirect staff to POS if trying to access restricted routes
                const posUrl = new URL("/pos", request.url);
                return NextResponse.redirect(posUrl);
            }
        }

        return NextResponse.next();
    } catch {
        // Invalid session, redirect to login
        const loginUrl = new URL("/login", request.url);
        const response = NextResponse.redirect(loginUrl);
        response.cookies.delete("session");
        return response;
    }
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public files (images, etc.)
         */
        "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    ],
};
