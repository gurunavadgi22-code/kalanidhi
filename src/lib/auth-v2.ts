import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import type { AccountRole } from "@/lib/types-v2";
import type { LanguageCode } from "@/lib/types";
import { USER_COOKIE_NAME } from "@/lib/auth";

const SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() ||
  process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
  process.env.ADMIN_PASSCODE?.trim() ||
  "kalaasetu-dev-only-secret-change-in-prod";

export interface SessionPayload {
  id: string;
  phone: string;
  email: string | null;
  full_name: string;
  role: AccountRole;
  preferred_language: LanguageCode;
  easy_mode: boolean;
  exp: number;
}

// ── Password Hashing (Node built-in scrypt) ───────────────────────────────

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash?: string | null): boolean {
  if (!storedHash || !storedHash.startsWith("scrypt:")) return false;
  const [, salt, hex] = storedHash.split(":");
  if (!salt || !hex) return false;
  const derived = scryptSync(password, salt, 64);
  const expected = Buffer.from(hex, "hex");
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

// ── Signed HMAC Session Token ──────────────────────────────────────────────

function sign(data: string): string {
  return createHmac("sha256", SESSION_SECRET).update(data).digest("base64url");
}

export function createSessionToken(
  user: Omit<SessionPayload, "exp">,
  rememberMe = true
): string {
  const ttlSeconds = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24;
  const payload: SessionPayload = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `v2.${encoded}.${sign(encoded)}`;
}

export function verifySessionToken(raw?: string): SessionPayload | null {
  if (!raw) return null;
  if (raw.startsWith("v2.")) {
    const parts = raw.split(".");
    if (parts.length !== 3) return null;
    const [, encoded, sig] = parts;
    const expected = sign(encoded);
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) return null;
    try {
      const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
      if (!parsed || typeof parsed.exp !== "number" || parsed.exp < Math.floor(Date.now() / 1000)) {
        return null;
      }
      if (!["customer", "artisan", "coordinator", "admin"].includes(parsed.role)) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  // Backward compatibility with legacy v1 unsigned cookie
  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as {
      phone?: string;
      role?: string;
      full_name?: string;
    };
    if (parsed.phone && (parsed.role === "customer" || parsed.role === "artisan")) {
      return {
        id: `legacy-${parsed.phone}`,
        phone: parsed.phone,
        email: null,
        full_name: parsed.full_name || "",
        role: parsed.role,
        preferred_language: "kn-IN",
        easy_mode: false,
        exp: Math.floor(Date.now() / 1000) + 3600,
      };
    }
  } catch {
    return null;
  }
  return null;
}

export function setSessionCookie(
  res: NextResponse,
  user: Omit<SessionPayload, "exp">,
  rememberMe = true
): void {
  const token = createSessionToken(user, rememberMe);
  res.cookies.set(USER_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24,
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(USER_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getSessionUser(): Promise<SessionPayload | null> {
  const store = await cookies();
  return verifySessionToken(store.get(USER_COOKIE_NAME)?.value);
}

export async function hasRole(allowed: AccountRole[]): Promise<SessionPayload | null> {
  const user = await getSessionUser();
  if (!user) return null;
  if (!allowed.includes(user.role)) return null;
  return user;
}

// ── Simple in-memory rate limiter for auth / AI endpoints ──────────────────
const bucket = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(key: string, maxRequests = 20, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = bucket.get(key);
  if (!entry || entry.resetAt <= now) {
    bucket.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

export function generateResetToken(): { raw: string; hash: string; expiresAt: string } {
  const raw = randomBytes(24).toString("hex");
  const hash = createHmac("sha256", SESSION_SECRET).update(raw).digest("hex");
  const expiresAt = new Date(Date.now() + 1000 * 60 * 30).toISOString();
  return { raw, hash, expiresAt };
}

export function hashResetToken(raw: string): string {
  return createHmac("sha256", SESSION_SECRET).update(raw).digest("hex");
}
