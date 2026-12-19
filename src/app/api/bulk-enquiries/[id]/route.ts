import { NextResponse } from "next/server";
import { updateBulkEnquiryStatus } from "@/lib/data/store";
import type { BulkEnquiryStatus } from "@/lib/types";

const ALLOWED_STATUSES: BulkEnquiryStatus[] = ["enquiry", "quoted", "confirmed", "declined"];

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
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
