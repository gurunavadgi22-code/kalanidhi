import { NextResponse } from "next/server";
import { createBulkEnquiry, listBulkEnquiries } from "@/lib/data/store";
import { canAccessArtisanRecord, resolveActor } from "@/lib/authz";
import { logActivity } from "@/lib/activity-log";
import { validateIndianPhone, validateQuantity } from "@/lib/validation";
import type { BulkUnit } from "@/lib/types";

export async function GET() {
  const actor = await resolveActor();
  if (!actor.session && !actor.isAdmin) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const all = await listBulkEnquiries();
  if (actor.isAdminRole) {
    return NextResponse.json({ bulk_enquiries: all });
  }
  if (actor.session?.role === "artisan") {
    const scoped = all.filter((b) => canAccessArtisanRecord(actor, b.artisan_id));
    return NextResponse.json({ bulk_enquiries: scoped });
  }
  const own = all.filter((b) => actor.userPhone && b.buyer_phone === actor.userPhone);
  return NextResponse.json({ bulk_enquiries: own });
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

    const phoneRes = validateIndianPhone(body.buyer_phone || "");
    const qtyRes = validateQuantity(body.quantity, 10, 100_000);

    if (!body.product_id || !phoneRes.ok) {
      return NextResponse.json(
        { error: "product_id and valid 10-digit Indian mobile number are required." },
        { status: 400 }
      );
    }
    if (!qtyRes.ok) {
      return NextResponse.json(
        { error: "Bulk order minimum quantity is 10." },
        { status: 400 }
      );
    }

    // Store resolves artisan_id strictly from product record if omitted/overridden
    const bulk_enquiry = await createBulkEnquiry({
      product_id: body.product_id,
      buyer_phone: phoneRes.value!,
      quantity: qtyRes.value!,
      unit: body.unit,
      target_delivery_date: body.target_delivery_date,
      note: (body.note || "").slice(0, 600),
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
