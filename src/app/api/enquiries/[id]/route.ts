import { NextResponse } from "next/server";
import { updateEnquiryStatus } from "@/lib/data/store";
import type { EnquiryStatus } from "@/lib/types";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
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
