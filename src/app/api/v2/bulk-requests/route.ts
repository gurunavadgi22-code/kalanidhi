import { NextResponse } from "next/server";
import { canAccessArtisanRecord, resolveActor } from "@/lib/authz";
import {
  createBulkOrderRequest,
  listBulkOrderRequests,
} from "@/lib/data/marketplace-store";
import { validateFullName, validateIndianPhone, validateQuantity } from "@/lib/validation";

export async function GET(req: Request) {
  const actor = await resolveActor();
  if (!actor.session && !actor.isAdmin) {
    return NextResponse.json({ error: "Please log in to view bulk order requests." }, { status: 401 });
  }

  const scope = new URL(req.url).searchParams.get("scope") || "mine";

  if (scope === "all") {
    if (actor.isAdminRole) {
      return NextResponse.json({ requests: await listBulkOrderRequests() });
    }
    if (actor.session?.role === "artisan") {
      const all = await listBulkOrderRequests();
      const own = all.filter((r) => canAccessArtisanRecord(actor, r.artisan_id));
      return NextResponse.json({ requests: own });
    }
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const requests = await listBulkOrderRequests({
    customer_profile_id: actor.userId || undefined,
    customer_phone: actor.userPhone || undefined,
  });
  return NextResponse.json({ requests });
}

export async function POST(req: Request) {
  const actor = await resolveActor();
  const session = actor.session;

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const nameRes = validateFullName(body.customer_name || session?.full_name || "");
  if (!nameRes.ok) return NextResponse.json({ error: nameRes.error }, { status: 400 });

  const phoneRes = validateIndianPhone(body.customer_phone || session?.phone || "");
  if (!phoneRes.ok) return NextResponse.json({ error: phoneRes.error }, { status: 400 });

  const qtyRes = validateQuantity(body.quantity, 10, 100_000);
  if (!qtyRes.ok) return NextResponse.json({ error: qtyRes.error }, { status: 400 });

  const productId = typeof body.product_id === "string" ? body.product_id : "";
  const deliveryLocation =
    typeof body.delivery_location === "string" ? body.delivery_location.trim() : "";
  if (!productId) return NextResponse.json({ error: "Please select a product." }, { status: 400 });
  if (deliveryLocation.length < 3) {
    return NextResponse.json({ error: "Delivery location is required." }, { status: 400 });
  }

  // SECURITY: Never trust customer_profile_id from request body
  const result = await createBulkOrderRequest({
    customer_profile_id: actor.userId,
    customer_name: nameRes.value!,
    customer_phone: phoneRes.value!,
    product_id: productId,
    quantity: qtyRes.value!,
    unit: typeof body.unit === "string" ? body.unit : "pieces",
    delivery_location: deliveryLocation,
    requirements: typeof body.requirements === "string" ? body.requirements.slice(0, 600) : "",
    target_date: typeof body.target_date === "string" && body.target_date ? body.target_date : null,
  });

  if (result.error || !result.request) {
    return NextResponse.json({ error: result.error || "Could not create request." }, { status: 400 });
  }
  return NextResponse.json({ request: result.request }, { status: 201 });
}
