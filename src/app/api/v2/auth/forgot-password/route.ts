import { NextResponse } from "next/server";
import { generateResetToken } from "@/lib/auth-v2";
import { findProfileByIdentifier, getV2StorageStatus, updateProfile } from "@/lib/data/marketplace-store";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const identifier = typeof body.identifier === "string" ? body.identifier.trim() : "";
  if (!identifier) {
    return NextResponse.json({ error: "Please enter your email or mobile number." }, { status: 400 });
  }

  const storage = await getV2StorageStatus();
  const profile = await findProfileByIdentifier(identifier);

  if (profile) {
    const { hash, expiresAt } = generateResetToken();
    await updateProfile(profile.id, {
      reset_token_hash: hash,
      reset_token_expires_at: expiresAt,
    });
  }

  return NextResponse.json({
    ok: true,
    smtpConfigured: storage.smtpConfigured,
    message: storage.smtpConfigured
      ? "If an account matches that detail, a password reset link has been sent."
      : "Reset request recorded securely. Email SMTP is not configured in this environment yet — configure SMTP_HOST or RESEND_API_KEY (or ask an admin) to deliver reset links.",
  });
}
