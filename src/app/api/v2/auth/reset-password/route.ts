import { NextResponse } from "next/server";
import { hashPassword, hashResetToken } from "@/lib/auth-v2";
import {
  findProfileByResetTokenHash,
  syncLegacyUserPasswordHash,
  updateProfile,
} from "@/lib/data/marketplace-store";
import { validatePassword } from "@/lib/validation";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const token = typeof body.token === "string" ? body.token.trim() : "";
  const cleanPassword = typeof body.password === "string" ? body.password.trim() : body.password;
  const passRes = validatePassword(cleanPassword);
  if (!token) return NextResponse.json({ error: "Reset token is required." }, { status: 400 });
  if (!passRes.ok) return NextResponse.json({ error: passRes.error }, { status: 400 });

  const profile = await findProfileByResetTokenHash(hashResetToken(token));
  if (!profile) {
    return NextResponse.json({ error: "Reset link is invalid or has expired." }, { status: 400 });
  }

  const newHash = hashPassword(passRes.value!);
  await updateProfile(profile.id, {
    password_hash: newHash,
    reset_token_hash: null,
    reset_token_expires_at: null,
  });
  await syncLegacyUserPasswordHash(profile.phone, newHash);

  return NextResponse.json({ ok: true, message: "Password updated successfully." });
}
