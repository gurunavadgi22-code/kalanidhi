import { NextResponse } from "next/server";
import { hashPassword, hashResetToken } from "@/lib/auth-v2";
import { findProfileByResetTokenHash, updateProfile } from "@/lib/data/marketplace-store";
import { validatePassword } from "@/lib/validation";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const token = typeof body.token === "string" ? body.token.trim() : "";
  const passRes = validatePassword(body.password);
  if (!token) return NextResponse.json({ error: "Reset token is required." }, { status: 400 });
  if (!passRes.ok) return NextResponse.json({ error: passRes.error }, { status: 400 });

  const profile = await findProfileByResetTokenHash(hashResetToken(token));
  if (!profile) {
    return NextResponse.json({ error: "Reset link is invalid or has expired." }, { status: 400 });
  }

  await updateProfile(profile.id, {
    password_hash: hashPassword(passRes.value!),
    reset_token_hash: null,
    reset_token_expires_at: null,
  });

  return NextResponse.json({ ok: true, message: "Password updated successfully." });
}
