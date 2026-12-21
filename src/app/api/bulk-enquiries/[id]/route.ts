import { NextResponse } from "next/server";
import { listBulkEnquiries, updateBulkEnquiryStatus } from "@/lib/data/store";
import { canAccessArtisanRecord, resolveActor } from "@/lib/authz";
import type { BulkEnquiryStatus } from "@/lib/types";

const ALLOWED_STATUSES: BulkEnquiryStatus[] = ["enquiry", "quoted", "confirmed", "declined"];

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
    const all = await listBulkEnquiries();
    const existing = all.find((b) => b.id === id);
    if (!existing) {
      return NextResponse.json({ error: "Bulk enquiry not found" }, { status: 404 });
    }

    if (
      !actor.isAdminRole &&
      !(actor.session?.role === "artisan" && canAccessArtisanRecord(actor, existing.artisan_id))
    ) {
      return NextResponse.json(
        { error: "Forbidden: only the owning artisan or admin can update bulk enquiry status." },
        { status: 403 }
      );
    }

    const body = (await req.json()) as { status?: string };
    const status = ALLOWED_STATUSES.includes(body.status as BulkEnquiryStatus)
      ? (body.status as BulkEnquiryStatus)
      : null;

    if (!status) {
      return NextResponse.json(
        { error: "Invalid status. Use enquiry, quoted, confirmed, or declined." },
        { status: 400 }
      );
    }

    const updated = await updateBulkEnquiryStatus(id, status);
    if (!updated) {
      return NextResponse.json({ error: "Bulk enquiry not found" }, { status: 404 });
    }
    return NextResponse.json({ bulk_enquiry: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Bulk status update failed" },
      { status: 500 }
    );
  }
}
