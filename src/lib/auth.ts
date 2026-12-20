import { cookies } from "next/headers";
import type { UserRole } from "@/lib/types";

export const USER_COOKIE_NAME = "kalanidhi_user";
export const USER_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export interface SessionUser {
  phone: string;
  role: UserRole;
  full_name: string;
}

export function serializeUserCookie(user: SessionUser): string {
  return Buffer.from(JSON.stringify(user), "utf8").toString("base64url");
}

export function parseUserCookie(raw?: string): SessionUser | null {
  if (!raw) return null;
  try {
    const decoded = Buffer.from(raw, "base64url").toString("utf8");
    const parsed = JSON.parse(decoded) as Partial<SessionUser>;
    if (
      typeof parsed.phone === "string" &&
      parsed.phone.length >= 10 &&
      (parsed.role === "artisan" || parsed.role === "customer")
    ) {
      return {
        phone: parsed.phone,
        role: parsed.role,
        full_name: typeof parsed.full_name === "string" ? parsed.full_name : "",
      };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Server helper to read the signed-in user from the `kalanidhi_user` httpOnly cookie.
 */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  return parseUserCookie(cookieStore.get(USER_COOKIE_NAME)?.value);
}
