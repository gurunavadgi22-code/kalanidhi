import { NextResponse } from "next/server";
import { logActivity } from "@/lib/activity-log";
import type { ActivityEventType, ActivityRole } from "@/lib/types";

const ALLOWED_ROLES: ActivityRole[] = ["artisan", "buyer", "admin"];
const ALLOWED_EVENTS: ActivityEventType[] = [
  "register",
  "login",
  "enquiry",
  "bulk_enquiry",
  "product_published",
];

/**
 * Accepts safe activity events from client-side flows (e.g. mock OTP verify on /onboarding).
 * Never accepts or stores OTPs, passwords, or session tokens.
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      phone?: string;
      role?: string;
      eventType?: string;
      meta?: Record<string, unknown>;
    };

    const role = ALLOWED_ROLES.includes(body.role as ActivityRole)
      ? (body.role as ActivityRole)
      : null;
    const eventType = ALLOWED_EVENTS.includes(body.eventType as ActivityEventType)
      ? (body.eventType as ActivityEventType)
      : null;

    if (!role || !eventType) {
      return NextResponse.json({ error: "Invalid role or eventType." }, { status: 400 });
    }

    const phone = String(body.phone || "").replace(/\D/g, "").slice(-10);
    await logActivity({
      phone,
      role,
      eventType,
      meta: body.meta && typeof body.meta === "object" ? body.meta : undefined,
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
