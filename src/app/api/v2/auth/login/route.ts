import { NextResponse } from "next/server";
import { checkRateLimit, setSessionCookie, verifyPassword } from "@/lib/auth-v2";
import { findProfileByIdentifier, toPublicProfile } from "@/lib/data/marketplace-store";
import { logActivity } from "@/lib/activity-log";

function maskIdentifier(raw: string): string {
  if (raw.includes("@")) {
    const [local, domain] = raw.split("@");
    return `${(local || "").slice(0, 2)}***@${domain || ""}`;
  }
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 4 ? `***${digits.slice(-4)}` : "***";
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`login:${ip}`, 20, 60_000)) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const identifier = typeof body.identifier === "string" ? body.identifier.trim() : "";
  const password = typeof body.password === "string" ? body.password.trim() : "";
  const rememberMe = body.remember_me !== false;

  if (!identifier || !password) {
    return NextResponse.json(
      { error: "Please enter your email or mobile number and password." },
      { status: 400 }
    );
  }

  // Strict per-account rate limit: max 5 attempts per phone/email per 10 minutes
  const normId = identifier.includes("@")
    ? identifier.toLowerCase()
    : identifier.replace(/\D/g, "").slice(-10) || identifier.toLowerCase();
  if (!checkRateLimit(`login-id:${normId}`, 5, 10 * 60_000)) {
    return NextResponse.json(
      {
        error:
          "Too many login attempts for this account. Please wait 10 minutes and try again.",
      },
      { status: 429 }
    );
  }

  const masked = maskIdentifier(identifier);
  const profile = await findProfileByIdentifier(identifier);

  if (!profile) {
    console.info("[auth/login] failed", { reason: "user_not_found", id: masked });
    return NextResponse.json(
      {
        code: "USER_NOT_FOUND",
        error: "No account found with this email or mobile number. Please sign up first.",
      },
      { status: 401 }
    );
  }

  if (!profile.password_hash || !profile.password_hash.trim()) {
    console.info("[auth/login] failed", {
      reason: "password_hash_null",
      id: masked,
      role: profile.role,
    });
    return NextResponse.json(
      {
        code: "NO_PASSWORD_SET",
        error: "This account has no password set. Please sign up again or reset password.",
      },
      { status: 401 }
    );
  }

  if (!verifyPassword(password, profile.password_hash)) {
    console.info("[auth/login] failed", {
      reason: "hash_mismatch",
      id: masked,
      role: profile.role,
      hashFormat: profile.password_hash.startsWith("scrypt:") ? "scrypt" : "unknown",
    });
    return NextResponse.json(
      {
        code: "INVALID_PASSWORD",
        error: "Wrong password. Please check your password and try again.",
      },
      { status: 401 }
    );
  }

  if (!profile.is_active) {
    console.info("[auth/login] failed", { reason: "account_disabled", id: masked });
    return NextResponse.json(
      {
        code: "ACCOUNT_DISABLED",
        error: "This account is currently disabled. Please contact Kalaasetu support.",
      },
      { status: 403 }
    );
  }

  void logActivity({
    phone: profile.phone,
    role: profile.role === "customer" ? "buyer" : profile.role === "admin" ? "admin" : "artisan",
    eventType: "login",
    meta: { source: "login_v2" },
  });

  const pub = toPublicProfile(profile);
  const res = NextResponse.json({ user: pub });
  setSessionCookie(
    res,
    {
      id: profile.id,
      phone: profile.phone,
      email: profile.email,
      full_name: profile.full_name,
      role: profile.role,
      preferred_language: profile.preferred_language,
      easy_mode: profile.easy_mode,
    },
    rememberMe
  );
  return res;
}
