import { NextResponse } from "next/server";
import { canAccessOrder, resolveActor } from "@/lib/authz";
import { cancelOrderWithCommission, getOrderById } from "@/lib/data/store";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await resolveActor();
  if (!actor.session && !actor.isAdmin) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await getOrderById(id);
  if (!existing) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (!canAccessOrder(actor, existing)) {
    return NextResponse.json({ error: "Forbidden: you cannot cancel this order." }, { status: 403 });
  }

  const body = (await req.json().catch(() => ({}))) as { reason?: string };
  const cancelledBy = actor.isAdminRole
    ? "admin"
    : actor.session?.role === "artisan"
      ? "artisan"
      : "buyer";

  const result = await cancelOrderWithCommission(id, {
    cancelledBy,
    reason: body.reason || "Cancelled before shipment",
  });

  if (result.error || !result.order) {
    return NextResponse.json({ error: result.error || "Could not cancel order." }, { status: 400 });
  }

  return NextResponse.json({
    order: result.order,
    admin_commission_amount: result.order.admin_commission_amount,
  });
}
