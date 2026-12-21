import { NextResponse } from "next/server";
import { getSessionUser, hashPassword } from "@/lib/auth-v2";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createProfileRecord, toPublicProfile } from "@/lib/data/marketplace-store";
import {
  validateEmail,
  validateFullName,
  validateIndianPhone,
  validatePassword,
} from "@/lib/validation";

export async function POST(req: Request) {
  const isAdmin = (await isAdminAuthenticated()) || (await getSessionUser())?.role === "admin";
  if (!isAdmin) return NextResponse.json({ error: "Admin access required." }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const nameRes = validateFullName(body.full_name);
  if (!nameRes.ok) return NextResponse.json({ error: nameRes.error }, { status: 400 });
  const emailRes = validateEmail(body.email, true);
  if (!emailRes.ok) return NextResponse.json({ error: emailRes.error }, { status: 400 });
  const phoneRes = validateIndianPhone(body.phone);
  if (!phoneRes.ok) return NextResponse.json({ error: phoneRes.error }, { status: 400 });
  const passRes = validatePassword(body.password);
  if (!passRes.ok) return NextResponse.json({ error: passRes.error }, { status: 400 });

  const role =
    body.role === "admin" || body.role === "coordinator" || body.role === "artisan"
      ? body.role
      : "customer";

  const { profile, error } = await createProfileRecord({
    full_name: nameRes.value!,
    email: emailRes.value!,
    phone: phoneRes.value!,
    password_hash: hashPassword(passRes.value!),
    role,
    preferred_language: "kn-IN",
    easy_mode: false,
  });

  if (!profile) return NextResponse.json({ error: error || "Could not create user." }, { status: 409 });
  return NextResponse.json({ user: toPublicProfile(profile) }, { status: 201 });
}
