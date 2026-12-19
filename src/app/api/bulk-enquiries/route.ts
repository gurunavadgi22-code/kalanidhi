import { NextResponse } from "next/server";
import { createBulkEnquiry, listBulkEnquiries } from "@/lib/data/store";
import { logActivity } from "@/lib/activity-log";
import type { BulkUnit } from "@/lib/types";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const phone = url.searchParams.get("phone") || url.searchParams.get("buyer_phone") || undefined;
  const bulk_enquiries = await listBulkEnquiries({ phone });
  return NextResponse.json({ bulk_enquiries });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      product_id?: string;
      artisan_id?: string;
      buyer_phone?: string;
      quantity?: number;
      unit?: BulkUnit;
      target_delivery_date?: string | null;
      note?: string;
    };

    const buyerPhone = (body.buyer_phone || "").replace(/\D/g, "");
    const qty = Math.round(Number(body.quantity) || 0);

    if (!body.product_id || buyerPhone.length < 10) {
      return NextResponse.json(
        { error: "product_id and valid 10-digit buyer_phone are required." },
        { status: 400 }
      );
    }

    if (qty < 10) {
      return NextResponse.json(
        { error: "Bulk order minimum quantity is 10." },
        { status: 400 }
      );
    }

    const bulk_enquiry = await createBulkEnquiry({
      product_id: body.product_id,
      artisan_id: body.artisan_id,
      buyer_phone: buyerPhone.slice(-10),
      quantity: qty,
      unit: body.unit,
      target_delivery_date: body.target_delivery_date,
      note: body.note,
    });

    void logActivity({
      phone: bulk_enquiry.buyer_phone,
      role: "buyer",
      eventType: "bulk_enquiry",
      meta: { product_id: bulk_enquiry.product_id, quantity: bulk_enquiry.quantity },
    });

    return NextResponse.json({ bulk_enquiry }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create bulk enquiry" },
      { status: 500 }
    );
  }
}
