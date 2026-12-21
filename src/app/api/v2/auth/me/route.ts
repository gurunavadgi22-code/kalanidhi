import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-v2";
import { getProfileById, toPublicProfile } from "@/lib/data/marketplace-store";

export async function GET() {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ user: null });

  const profile = await getProfileById(session.id);
  if (profile) {
    return NextResponse.json({ user: toPublicProfile(profile) });
  }
  return NextResponse.json({
    user: {
      id: session.id,
      full_name: session.full_name,
      email: session.email,
      phone: session.phone,
      role: session.role,
      preferred_language: session.preferred_language,
      easy_mode: session.easy_mode,
      email_verified: false,
      is_active: true,
    },
  });
}
