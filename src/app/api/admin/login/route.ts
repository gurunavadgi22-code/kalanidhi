import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_MAX_AGE,
  ADMIN_COOKIE_NAME,
  ADMIN_COOKIE_VALUE,
  verifyAdminPasscode,
} from "@/lib/admin-auth";

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { passcode?: unknown };
    const passcode = typeof body.passcode === "string" ? body.passcode : "";

    if (!passcode.trim() || !verifyAdminPasscode(passcode)) {
      return NextResponse.json({ error: "Invalid admin passcode." }, { status: 401 });
    }

    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_COOKIE_NAME, ADMIN_COOKIE_VALUE, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: ADMIN_COOKIE_MAX_AGE,
      path: "/",
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Login failed. Please try again." }, { status: 500 });
  }
}
