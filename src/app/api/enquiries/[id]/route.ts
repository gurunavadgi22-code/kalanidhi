import { NextResponse } from "next/server";
import { listEnquiries, updateEnquiryStatus } from "@/lib/data/store";
import { canAccessArtisanRecord, resolveActor } from "@/lib/authz";
import type { EnquiryStatus } from "@/lib/types";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await resolveActor();
    if (!actor.session && !actor.isAdmin) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { id } = await context.params;
    const all = await listEnquiries();
    const existing = all.find((e) => e.id === id);
    if (!existing) {
      return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
    }

    if (
      !actor.isAdminRole &&
      !(actor.session?.role === "artisan" && canAccessArtisanRecord(actor, existing.artisan?.id || existing.product?.artisan_id))
    ) {
      return NextResponse.json(
        { error: "Forbidden: only the owning artisan or admin can update enquiry status." },
        { status: 403 }
      );
    }

    const body = (await req.json()) as { status?: EnquiryStatus };
    const status: EnquiryStatus = body.status === "confirmed" ? "confirmed" : "enquiry";

    const updated = await updateEnquiryStatus(id, status);
    if (!updated) {
      return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
    }
    return NextResponse.json({ enquiry: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Status update failed" },
      { status: 500 }
    );
  }
}
