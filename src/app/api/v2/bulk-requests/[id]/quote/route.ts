import { NextResponse } from "next/server";
import { canAccessArtisanRecord, isSameCustomer, resolveActor } from "@/lib/authz";
import {
  getBulkOrderRequestById,
  respondToBulkQuote,
  sendBulkQuote,
} from "@/lib/data/marketplace-store";
import { validatePrice, validateQuantity } from "@/lib/validation";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await resolveActor();
  if (!actor.session && !actor.isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const bulkReq = await getBulkOrderRequestById(id);
  if (!bulkReq) {
    return NextResponse.json({ error: "Bulk request not found." }, { status: 404 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  // Customer response to quotation — strictly owner customer or admin
  if (body.action === "accept" || body.action === "reject" || body.action === "revision") {
    const ownsRequest = isSameCustomer(actor, {
      profile_id: bulkReq.customer_profile_id,
      phone: bulkReq.customer_phone,
    });
    if (!ownsRequest) {
      return NextResponse.json(
        { error: "Forbidden: only the requesting customer or admin can respond to this quote." },
        { status: 403 }
      );
    }
    const res = await respondToBulkQuote({
      request_id: id,
      action: body.action,
      note: typeof body.note === "string" ? body.note.slice(0, 400) : undefined,
    });
    if (res.error) return NextResponse.json({ error: res.error }, { status: 400 });
    return NextResponse.json(res);
  }

  // Artisan sending quotation — strictly owning artisan or admin (never trust body.artisan_id)
  if (!actor.isAdminRole && !(actor.session?.role === "artisan" && canAccessArtisanRecord(actor, bulkReq.artisan_id))) {
    return NextResponse.json(
      { error: "Forbidden: only the assigned artisan or admin can send quotations." },
      { status: 403 }
    );
  }

  const priceRes = validatePrice(body.unit_price);
  if (!priceRes.ok) return NextResponse.json({ error: priceRes.error }, { status: 400 });
  const daysRes = validateQuantity(body.production_days ?? 10, 1, 365);
  if (!daysRes.ok) return NextResponse.json({ error: daysRes.error }, { status: 400 });

  const deliveryCharge = Math.max(0, Number(body.delivery_charge) || 0);
  const validUntil =
    typeof body.valid_until === "string" && body.valid_until
      ? body.valid_until
      : new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

  const result = await sendBulkQuote({
    request_id: id,
    artisan_id: bulkReq.artisan_id,
    unit_price: priceRes.value!,
    delivery_charge: deliveryCharge,
    production_days: daysRes.value!,
    valid_until: validUntil,
    terms_note: typeof body.terms_note === "string" ? body.terms_note.slice(0, 500) : "",
  });

  if (result.error) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ quote: result.quote }, { status: 201 });
}
