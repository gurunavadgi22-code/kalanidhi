import { NextResponse } from "next/server";
import { getOrderById, updateOrderStatus } from "@/lib/data/store";
import { canAccessArtisanRecord, canAccessOrder, resolveActor } from "@/lib/authz";
import type { OrderStatus } from "@/lib/types";

const ALLOWED_ORDER_STATUSES: OrderStatus[] = [
  "placed",
  "confirmed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await resolveActor();
  if (!actor.session && !actor.isAdmin) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const order = await getOrderById(id);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (!canAccessOrder(actor, order)) {
    return NextResponse.json({ error: "Forbidden: you do not have access to this order." }, { status: 403 });
  }
  const canSeeOtp =
    actor.isAdminRole ||
    actor.session?.role === "artisan" ||
    order.delivery_status === "out_for_delivery" ||
    order.delivery_status === "delivered";
  const safeOrder = canSeeOtp ? order : { ...order, delivery_otp: null };
  return NextResponse.json({ order: safeOrder });
}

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
    const body = (await req.json().catch(() => ({}))) as { status?: string };
    const nextStatus = ALLOWED_ORDER_STATUSES.includes(body.status as OrderStatus)
      ? (body.status as OrderStatus)
      : null;

    if (!nextStatus) {
      return NextResponse.json(
        { error: "Invalid status. Use placed, confirmed, shipped, out_for_delivery, or delivered." },
        { status: 400 }
      );
    }

    const existing = await getOrderById(id);
    if (!existing) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (!actor.isAdminRole && !(actor.session?.role === "artisan" && canAccessArtisanRecord(actor, existing.artisan_id))) {
      return NextResponse.json(
        { error: "Only the artisan owning this product or an admin can update order status." },
        { status: 403 }
      );
    }

    const updated = await updateOrderStatus(id, nextStatus);
    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ order: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not update order status." },
      { status: 500 }
    );
  }
}
