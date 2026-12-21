import { NextResponse } from "next/server";
import { canAccessArtisanRecord, resolveActor } from "@/lib/authz";
import {
  clearCart,
  getCartItems,
  getV2StorageStatus,
  listExtendedOrders,
  placeExtendedOrder,
} from "@/lib/data/marketplace-store";
import { validateAddress, validateFullName, validateIndianPhone } from "@/lib/validation";

export async function GET(req: Request) {
  const actor = await resolveActor();
  const url = new URL(req.url);
  const scope = url.searchParams.get("scope") || "mine";

  if (scope === "all") {
    if (!actor.session && !actor.isAdmin) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    if (!actor.isAdminRole) {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }
    return NextResponse.json({ orders: await listExtendedOrders() });
  }

  if (scope === "artisan") {
    if (!actor.session && !actor.isAdmin) {
      return NextResponse.json({ error: "Artisan login required." }, { status: 401 });
    }
    if (!actor.isAdminRole && actor.session?.role !== "artisan") {
      return NextResponse.json({ error: "Artisan access required." }, { status: 403 });
    }
    const allOrders = await listExtendedOrders();
    const scoped = actor.isAdminRole
      ? allOrders
      : allOrders.filter((o) => canAccessArtisanRecord(actor, o.artisan_id));
    return NextResponse.json({ orders: scoped });
  }

  if (!actor.session && !actor.isAdmin) {
    return NextResponse.json({ error: "Please log in to view your orders." }, { status: 401 });
  }

  const orders = await listExtendedOrders({
    customer_profile_id: actor.userId || undefined,
    customer_phone: actor.userPhone || undefined,
  });
  return NextResponse.json({ orders });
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

  const paymentMethod = body.payment_method === "ONLINE" ? "ONLINE" : "COD";
  if (paymentMethod === "ONLINE") {
    const storage = await getV2StorageStatus();
    if (!storage.onlinePaymentConfigured) {
      return NextResponse.json(
        {
          error:
            "Online payment gateway is not configured yet in this environment. Please choose Cash on Delivery (COD).",
          onlinePaymentConfigured: false,
        },
        { status: 503 }
      );
    }
  }

  const nameRes = validateFullName(body.customer_name || session?.full_name || "");
  if (!nameRes.ok) return NextResponse.json({ error: nameRes.error }, { status: 400 });

  const phoneRes = validateIndianPhone(body.customer_phone || session?.phone || "");
  if (!phoneRes.ok) return NextResponse.json({ error: phoneRes.error }, { status: 400 });

  let addressString = typeof body.delivery_address === "string" ? body.delivery_address.trim() : "";
  if (body.address && typeof body.address === "object") {
    const addr = validateAddress(body.address as Record<string, string>);
    if (!addr.ok || !addr.value) {
      return NextResponse.json({ error: addr.error || "Invalid address." }, { status: 400 });
    }
    const v = addr.value;
    addressString = `${v.street}, ${v.village}, ${v.district}, ${v.state} - ${v.pincode}`;
  }
  if (addressString.length < 5) {
    return NextResponse.json({ error: "Please provide a complete delivery address." }, { status: 400 });
  }

  let items: Array<{ product_id: string; quantity: number }> = [];
  const source = body.order_source === "CART" ? "CART" : "SINGLE";

  if (source === "CART") {
    if (!session) {
      return NextResponse.json({ error: "Login required for cart checkout." }, { status: 401 });
    }
    const cart = await getCartItems(session.id);
    if (cart.length === 0) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }
    items = cart.map((c) => ({ product_id: c.product_id, quantity: c.quantity }));
  } else if (Array.isArray(body.items) && body.items.length > 0) {
    items = body.items.map((it: { product_id?: string; quantity?: number }) => ({
      product_id: String(it.product_id || ""),
      quantity: Number(it.quantity) || 1,
    }));
  } else if (typeof body.product_id === "string") {
    items = [{ product_id: body.product_id, quantity: Number(body.quantity) || 1 }];
  }

  // SECURITY: Always bind customer_profile_id strictly from verified server session cookie
  const result = await placeExtendedOrder({
    customer_profile_id: actor.userId,
    customer_name: nameRes.value!,
    customer_phone: phoneRes.value!,
    items,
    delivery_address: addressString,
    payment_method: paymentMethod,
    order_source: source,
    idempotency_key: typeof body.idempotency_key === "string" ? body.idempotency_key : undefined,
  });

  if (result.error || !result.order) {
    return NextResponse.json({ error: result.error || "Order failed." }, { status: 409 });
  }

  if (source === "CART" && session) {
    await clearCart(session.id);
  }

  return NextResponse.json({ order: result.order }, { status: 201 });
}
