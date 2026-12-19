import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getServerEnv } from "@/lib/env";

export const ADMIN_COOKIE_NAME = "kalanidhi_admin";
export const ADMIN_COOKIE_VALUE = "1";
export const ADMIN_COOKIE_MAX_AGE = 60 * 60 * 8; // 8 hours

/**
 * Constant-time passcode comparison against process.env.ADMIN_PASSCODE
 * (with fallback "kalanidhi-admin" only when env is missing).
 * Strictly server-side.
 */
export function verifyAdminPasscode(input: string): boolean {
  const { adminPasscode } = getServerEnv();
  const a = Buffer.from(input.trim(), "utf8");
  const b = Buffer.from(adminPasscode, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/**
 * Checks whether the current request carries a valid admin httpOnly cookie.
 */
export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const value = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return value === ADMIN_COOKIE_VALUE;
}
