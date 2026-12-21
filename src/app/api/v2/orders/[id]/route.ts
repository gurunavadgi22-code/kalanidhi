import { NextResponse } from "next/server";
import {
  canAccessArtisanRecord,
  canAccessOrder,
  isSameCustomer,
  resolveActor,
} from "@/lib/authz";
import {
  getExtendedOrderById,
  recordPaymentUpdate,
  transitionOrderStatus,
} from "@/lib/data/marketplace-store";
import type { ExtendedOrderStatus } from "@/lib/types-v2";

const VALID_STATUSES: ExtendedOrderStatus[] = [
  "placed",
  "confirmed",
  "preparing",
  "ready_for_dispatch",
  "shipped",
  "out_for_delivery",
  "delivered",
  "rejected",
  "cancelled",
  "return_requested",
  "returned",
  "refunded",
];

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await resolveActor();
  if (!actor.session && !actor.isAdmin) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const order = await getExtendedOrderById(id);
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  if (!canAccessOrder(actor, order)) {
    return NextResponse.json({ error: "Forbidden: you do not have access to this order." }, { status: 403 });
  }
  return NextResponse.json({ order });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await resolveActor();
  if (!actor.session && !actor.isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const order = await getExtendedOrderById(id);
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const ownsArtisanOrder = canAccessArtisanRecord(actor, order.artisan_id);
  const ownsCustomerOrder = isSameCustomer(actor, {
    profile_id: order.customer_profile_id,
    phone: order.customer_phone,
  });

  // Handle COD payment collection recording — strictly admin OR the owning artisan
  if (body.mark_cod_paid === true) {
    if (!actor.isAdminRole && !(actor.session?.role === "artisan" && ownsArtisanOrder)) {
      return NextResponse.json(
        { error: "Only the owning artisan or an admin can mark COD cash collected." },
        { status: 403 }
      );
    }
    const payment = await recordPaymentUpdate({
      order_id: id,
      status: "PAID",
      provider: "manual_cod",
      transaction_id: `COD-${Date.now().toString(36).toUpperCase()}`,
    });
    if (!payment) return NextResponse.json({ error: "Order payment not found." }, { status: 404 });
    return NextResponse.json({ order: await getExtendedOrderById(id), payment });
  }

  const nextStatus = String(body.status || "") as ExtendedOrderStatus;
  if (!VALID_STATUSES.includes(nextStatus)) {
    return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
  }

  if (!actor.isAdminRole) {
    if (actor.session?.role === "customer") {
      if (!ownsCustomerOrder) {
        return NextResponse.json({ error: "Forbidden: not your order." }, { status: 403 });
      }
      if (nextStatus !== "cancelled" && nextStatus !== "return_requested") {
        return NextResponse.json({ error: "Customers cannot set this status." }, { status: 403 });
      }
    } else if (actor.session?.role === "artisan") {
      if (!ownsArtisanOrder) {
        return NextResponse.json(
          { error: "Forbidden: you can only update orders for your own products." },
          { status: 403 }
        );
      }
    } else {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }
  }

  const updated = await transitionOrderStatus({
    order_id: id,
    status: nextStatus,
    note: typeof body.note === "string" ? body.note.slice(0, 300) : undefined,
    updated_by_role: actor.isAdminRole ? "admin" : actor.session?.role || "system",
    courier_provider:
      typeof body.courier_provider === "string" ? body.courier_provider.slice(0, 80) : undefined,
    tracking_number:
      typeof body.tracking_number === "string" ? body.tracking_number.slice(0, 80) : undefined,
    expected_delivery:
      typeof body.expected_delivery === "string" ? body.expected_delivery : undefined,
  });
  if (!updated) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  return NextResponse.json({ order: updated });
}
