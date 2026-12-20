import { NextResponse } from "next/server";
import { findUserByPhone } from "@/lib/data/store";
import {
  USER_COOKIE_MAX_AGE,
  USER_COOKIE_NAME,
  serializeUserCookie,
} from "@/lib/auth";
import { logActivity } from "@/lib/activity-log";

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { phone?: string };
    const cleanPhone = (body.phone || "").replace(/\D/g, "").slice(-10);

    if (cleanPhone.length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    const user = await findUserByPhone(cleanPhone);
    if (!user) {
      return NextResponse.json(
        { error: "No profile found. Please create one." },
        { status: 404 }
      );
    }

    const sessionUser = {
      phone: user.phone,
      role: user.role,
      full_name: user.full_name || "",
    };

    void logActivity({
      phone: sessionUser.phone,
      role: sessionUser.role === "artisan" ? "artisan" : "buyer",
      eventType: "login",
      meta: { source: "signin" },
    });

    const res = NextResponse.json({ user: sessionUser });
    res.cookies.set(USER_COOKIE_NAME, serializeUserCookie(sessionUser), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: USER_COOKIE_MAX_AGE,
      path: "/",
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Sign in failed." },
      { status: 500 }
    );
  }
}
