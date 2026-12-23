import { NextResponse } from "next/server";
import { createOrder, listOrders } from "@/lib/data/store";
import { canAccessArtisanRecord, resolveActor } from "@/lib/authz";
import { logActivity } from "@/lib/activity-log";
import { validateFullName, validateIndianPhone, validateQuantity } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const actor = await resolveActor();
  if (!actor.session && !actor.isAdmin) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const url = new URL(req.url);
  const artisanId = url.searchParams.get("artisan_id") || undefined;

  if (actor.isAdminRole) {
    return NextResponse.json({ orders: await listOrders({ artisan_id: artisanId }) });
  }

  if (actor.session?.role === "artisan") {
    const all = await listOrders();
    const own = all.filter((o) => canAccessArtisanRecord(actor, o.artisan_id));
    return NextResponse.json({ orders: own });
  }

  // Customers may strictly see only their own orders (ignore spoofed query params)
  const orders = await listOrders({ customer_phone: actor.userPhone || "__none__" });
  return NextResponse.json({ orders });
}

export async function POST(req: Request) {
  try {
    const actor = await resolveActor();
    const body = (await req.json().catch(() => ({}))) as {
      product_id?: string;
      customer_phone?: string;
      customer_name?: string;
      quantity?: number;
      delivery_address?: string | null;
      delivery_lat?: number | null;
      delivery_lng?: number | null;
      payment_method?: "cod" | "upi_qr";
    };

    if (!body.product_id) {
      return NextResponse.json({ error: "product_id is required." }, { status: 400 });
    }
    const phoneRes = validateIndianPhone(body.customer_phone || actor.userPhone || "");
    if (!phoneRes.ok) return NextResponse.json({ error: phoneRes.error }, { status: 400 });

    const nameRes = validateFullName(body.customer_name || actor.session?.full_name || "Customer");
    const qtyRes = validateQuantity(body.quantity ?? 1, 1, 1000);
    if (!qtyRes.ok) return NextResponse.json({ error: qtyRes.error }, { status: 400 });

    const order = await createOrder({
      product_id: body.product_id,
      customer_phone: phoneRes.value!,
      customer_name: nameRes.ok ? nameRes.value! : "Customer",
      quantity: qtyRes.value!,
      delivery_address: body.delivery_address || null,
      delivery_lat: body.delivery_lat ?? null,
      delivery_lng: body.delivery_lng ?? null,
      payment_method: body.payment_method === "upi_qr" ? "upi_qr" : "cod",
    });

    if (!order) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    void logActivity({
      phone: order.customer_phone,
      role: "buyer",
      eventType: "enquiry",
      meta: { order_id: order.id, product_id: order.product_id, quantity: order.quantity },
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not place order." },
      { status: 500 }
    );
  }
}
