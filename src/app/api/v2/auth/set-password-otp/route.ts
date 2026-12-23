import { NextResponse } from "next/server";
import { checkRateLimit, hashPassword } from "@/lib/auth-v2";
import {
  createProfileRecord,
  findAllProfilesByPhone,
  findLegacyUserByPhone,
  syncLegacyUserPasswordHash,
  updateProfile,
} from "@/lib/data/marketplace-store";
import { normalizeIndianPhone, validatePassword } from "@/lib/validation";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const rawPhone = typeof body.phone === "string" ? body.phone.trim() : "";
  const phone = normalizeIndianPhone(rawPhone);
  const otp = typeof body.otp === "string" ? body.otp.trim() : "";
  const password = typeof body.password === "string" ? body.password.trim() : "";
  const confirmPassword =
    typeof body.confirm_password === "string" ? body.confirm_password.trim() : undefined;

  if (phone.length !== 10) {
    return NextResponse.json(
      { error: "Please enter a valid 10-digit mobile number." },
      { status: 400 }
    );
  }

  if (!checkRateLimit(`set-pw:${phone}`, 5, 10 * 60_000)) {
    return NextResponse.json(
      { error: "Too many attempts for this number. Please wait 10 minutes." },
      { status: 429 }
    );
  }

  const expectedOtp = process.env.DEMO_OTP?.trim() || "123456";
  if (otp !== expectedOtp) {
    return NextResponse.json(
      { error: "Invalid OTP. Please enter the 6-digit demo OTP (123456)." },
      { status: 401 }
    );
  }

  const passRes = validatePassword(password);
  if (!passRes.ok) {
    return NextResponse.json({ error: passRes.error }, { status: 400 });
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    return NextResponse.json({ error: "Passwords do not match." }, { status: 400 });
  }

  const newHash = hashPassword(passRes.value!);
  const matches = await findAllProfilesByPhone(phone);

  if (matches.length > 0) {
    for (const p of matches) {
      await updateProfile(p.id, {
        password_hash: newHash,
        reset_token_hash: null,
        reset_token_expires_at: null,
      });
    }
    await syncLegacyUserPasswordHash(phone, newHash);
    console.info("[auth/set-password-otp] updated profiles", {
      phoneTail: phone.slice(-4),
      count: matches.length,
    });
    return NextResponse.json({
      ok: true,
      message: "Password updated successfully. You can now log in with your mobile number and password.",
    });
  }

  // Fallback for legacy users row that was never backfilled into profiles
  const legacyUser = await findLegacyUserByPhone(phone);
  if (legacyUser) {
    const { profile, error } = await createProfileRecord({
      id: legacyUser.id,
      full_name: legacyUser.full_name,
      email: null,
      phone,
      password_hash: newHash,
      role: legacyUser.role,
      preferred_language: "kn-IN",
      easy_mode: legacyUser.role === "artisan",
    });
    if (!profile) {
      return NextResponse.json(
        { error: error || "Could not set password for this account." },
        { status: 500 }
      );
    }
    console.info("[auth/set-password-otp] migrated legacy user with password", {
      phoneTail: phone.slice(-4),
    });
    return NextResponse.json({
      ok: true,
      message: "Password set successfully. You can now log in with your mobile number and password.",
    });
  }

  return NextResponse.json(
    { error: "No account found with this mobile number. Please sign up first." },
    { status: 404 }
  );
}
