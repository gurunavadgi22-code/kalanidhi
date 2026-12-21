import { NextResponse } from "next/server";
import { getSessionUser, setSessionCookie } from "@/lib/auth-v2";
import { toPublicProfile, updateProfile } from "@/lib/data/marketplace-store";
import { isSupportedLanguage } from "@/lib/i18n/translations";
import { validateFullName } from "@/lib/validation";

const FORBIDDEN_FIELDS = ["role", "is_active", "email_verified", "password_hash", "id"];

export async function PATCH(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  // SECURITY: Explicitly block attempts to escalate role or alter protected account fields
  for (const field of FORBIDDEN_FIELDS) {
    if (field in body && body[field] !== undefined) {
      return NextResponse.json(
        { error: `Forbidden: cannot modify protected field '${field}'.` },
        { status: 403 }
      );
    }
  }

  const patch: {
    full_name?: string;
    preferred_language?: "kn-IN" | "en-IN" | "hi-IN" | "mr-IN";
    easy_mode?: boolean;
  } = {};

  if (body.full_name !== undefined) {
    const nameRes = validateFullName(body.full_name);
    if (!nameRes.ok) return NextResponse.json({ error: nameRes.error }, { status: 400 });
    patch.full_name = nameRes.value!;
  }
  if (isSupportedLanguage(body.preferred_language)) {
    patch.preferred_language = body.preferred_language;
  }
  if (typeof body.easy_mode === "boolean") {
    patch.easy_mode = body.easy_mode;
  }

  const updated = await updateProfile(session.id, patch);
  const res = NextResponse.json({
    user: updated ? toPublicProfile(updated) : { ...session, ...patch },
  });
  setSessionCookie(res, {
    id: session.id,
    phone: session.phone,
    email: session.email,
    full_name: patch.full_name ?? session.full_name,
    role: session.role,
    preferred_language: patch.preferred_language ?? session.preferred_language,
    easy_mode: patch.easy_mode ?? session.easy_mode,
  });
  return res;
}
