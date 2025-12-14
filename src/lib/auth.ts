import { cookies } from "next/headers";

export interface SessionUser {
    userId: number;
    username: string;
    role: string;
    email?: string;
    profileImage?: string;
    parentId?: number | null;
    inventoryUserId?: number; // For data queries - manager's ID for staff, own ID for managers
}

export async function getSessionUser(): Promise<SessionUser | null> {
    try {
        const cookieStore = await cookies();
        const session = cookieStore.get("session");

        if (!session) {
            return null;
        }

        return JSON.parse(session.value) as SessionUser;
    } catch {
        return null;
    }
}

export async function requireAuth(): Promise<SessionUser> {
    const user = await getSessionUser();
    if (!user) {
        throw new Error("Unauthorized");
    }
    return user;
}

export async function requireManager(): Promise<SessionUser> {
    const user = await requireAuth();
    if (user.role !== "manager") {
        throw new Error("Forbidden - Manager access required");
    }
    return user;
}

// Get the user ID to use for inventory data queries
// Staff users should query using their manager's ID
export function getInventoryUserId(user: SessionUser): number {
    return user.inventoryUserId || user.userId;
}
