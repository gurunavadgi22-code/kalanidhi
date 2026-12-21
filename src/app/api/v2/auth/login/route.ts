import { NextResponse } from "next/server";
import { checkRateLimit, setSessionCookie, verifyPassword } from "@/lib/auth-v2";
import { findProfileByIdentifier, toPublicProfile } from "@/lib/data/marketplace-store";
import { logActivity } from "@/lib/activity-log";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`login:${ip}`, 20, 60_000)) {
    return NextResponse.json({ error: "Too many login attempts. Please wait a minute." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const identifier = typeof body.identifier === "string" ? body.identifier.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const rememberMe = body.remember_me !== false;

  if (!identifier || !password) {
    return NextResponse.json(
      { error: "Please enter your email/mobile number and password." },
      { status: 400 }
    );
  }

  const profile = await findProfileByIdentifier(identifier);
  if (!profile || !verifyPassword(password, profile.password_hash)) {
    return NextResponse.json(
      {
        error:
          "Invalid credentials. Please check your email/mobile and password. If you created an older phone-only account before passwords were enabled, use /join or ask an admin to reset access.",
      },
      { status: 401 }
    );
  }

  if (!profile.is_active) {
    return NextResponse.json(
      { error: "This account is currently disabled. Please contact Kalaasetu support." },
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
