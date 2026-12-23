import { NextResponse } from "next/server";
import {
  validateEmail,
  validateFullName,
  validateIndianPhone,
  validatePassword,
} from "@/lib/validation";
import { checkRateLimit, hashPassword, setSessionCookie } from "@/lib/auth-v2";
import {
  createProfileRecord,
  toPublicProfile,
  upsertArtisanProfileExt,
} from "@/lib/data/marketplace-store";
import { isSupportedLanguage } from "@/lib/i18n/translations";
import { logActivity } from "@/lib/activity-log";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`signup:${ip}`, 15, 60_000)) {
    return NextResponse.json({ error: "Too many signup attempts. Please wait a minute." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const cleanPhone = typeof body.phone === "string" ? body.phone.trim() : body.phone;
  const cleanEmail = typeof body.email === "string" ? body.email.trim() : body.email;
  const cleanPassword = typeof body.password === "string" ? body.password.trim() : body.password;
  const cleanConfirm =
    typeof body.confirm_password === "string"
      ? body.confirm_password.trim()
      : body.confirm_password;

  const nameRes = validateFullName(body.full_name);
  if (!nameRes.ok) return NextResponse.json({ error: nameRes.error, field: "full_name" }, { status: 400 });

  const emailRes = validateEmail(cleanEmail, true);
  if (!emailRes.ok) return NextResponse.json({ error: emailRes.error, field: "email" }, { status: 400 });

  const phoneRes = validateIndianPhone(cleanPhone);
  if (!phoneRes.ok) return NextResponse.json({ error: phoneRes.error, field: "phone" }, { status: 400 });

  const passRes = validatePassword(cleanPassword);
  if (!passRes.ok) return NextResponse.json({ error: passRes.error, field: "password" }, { status: 400 });

  if (cleanConfirm !== undefined && cleanPassword !== cleanConfirm) {
    return NextResponse.json(
      { error: "Passwords do not match.", field: "confirm_password" },
      { status: 400 }
    );
  }

  // SECURITY: Admin and Coordinator roles can NEVER be self-selected during public signup.
  const role = body.role === "artisan" ? "artisan" : "customer";
  const preferredLanguage = isSupportedLanguage(body.preferred_language)
    ? body.preferred_language
    : "kn-IN";

  const { profile, error } = await createProfileRecord({
    full_name: nameRes.value!,
    email: emailRes.value!,
    phone: phoneRes.value!,
    password_hash: hashPassword(passRes.value!),
    role,
    preferred_language: preferredLanguage,
    easy_mode: role === "artisan" && Boolean(body.easy_mode),
  });

  if (!profile) {
    return NextResponse.json({ error: error || "Could not create account." }, { status: 409 });
  }

  if (role === "artisan") {
    await upsertArtisanProfileExt({
      profile_id: profile.id,
      shop_name: String(body.shop_name || `${profile.full_name}'s Craft Studio`).slice(0, 100),
      village: String(body.village || "").slice(0, 80),
      district: String(body.district || "Belagavi").slice(0, 80),
      state: String(body.state || "Karnataka").slice(0, 80),
      craft_specialty: String(body.craft_specialty || "Handicrafts").slice(0, 100),
      bio: String(body.bio || "").slice(0, 500),
      experience_years: Number(body.experience_years) || 0,
      verification_status: "pending",
    });
  }

  void logActivity({
    phone: profile.phone,
    role: role === "artisan" ? "artisan" : "buyer",
    eventType: "register",
    meta: { source: "signup_v2", preferred_language: preferredLanguage },
  });

  const pub = toPublicProfile(profile);
  const res = NextResponse.json({ user: pub }, { status: 201 });
  setSessionCookie(res, {
    id: profile.id,
    phone: profile.phone,
    email: profile.email,
    full_name: profile.full_name,
    role: profile.role,
    preferred_language: profile.preferred_language,
    easy_mode: profile.easy_mode,
  });
  return res;
}
