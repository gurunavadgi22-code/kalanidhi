import { NextResponse } from "next/server";
import { createOrFindUser } from "@/lib/data/store";
import {
  USER_COOKIE_MAX_AGE,
  USER_COOKIE_NAME,
  serializeUserCookie,
} from "@/lib/auth";
import { logActivity } from "@/lib/activity-log";
import type { UserRole } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      full_name?: string;
      phone?: string;
      role?: string;
    };

    const fullName = (body.full_name || "").trim();
    const cleanPhone = (body.phone || "").replace(/\D/g, "").slice(-10);
    const role: UserRole = body.role === "artisan" ? "artisan" : "customer";

    if (!fullName) {
      return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    }
    if (cleanPhone.length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    const { user, created } = await createOrFindUser({
      full_name: fullName,
      phone: cleanPhone,
      role,
    });

    const sessionUser = {
      phone: user.phone,
      role: user.role,
      full_name: user.full_name || fullName,
    };

    void logActivity({
      phone: sessionUser.phone,
      role: sessionUser.role === "artisan" ? "artisan" : "buyer",
      eventType: created ? "register" : "login",
      meta: { source: "join" },
    });

    const res = NextResponse.json({ user: sessionUser, created }, { status: created ? 201 : 200 });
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
      { error: err instanceof Error ? err.message : "Could not create profile." },
      { status: 500 }
    );
  }
}
