import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { updateArtisanVerification } from "@/lib/data/store";
import type { VerificationStatus } from "@/lib/types";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await req.json().catch(() => ({}))) as {
    verification_status?: string;
    verification_note?: string;
  };

  const status = body.verification_status as VerificationStatus;
  if (status !== "approved" && status !== "rejected" && status !== "pending") {
    return NextResponse.json(
      { error: "verification_status must be pending, approved, or rejected." },
      { status: 400 }
    );
  }

  const updated = await updateArtisanVerification(id, status, body.verification_note || null);
  if (!updated) {
    return NextResponse.json({ error: "Artisan not found." }, { status: 404 });
  }

  return NextResponse.json({
    artisan: {
      id: updated.id,
      name: updated.name,
      verification_status: updated.verification_status,
      verification_note: updated.verification_note || null,
    },
  });
}
