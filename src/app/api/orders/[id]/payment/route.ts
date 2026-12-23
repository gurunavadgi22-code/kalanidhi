import { NextResponse } from "next/server";
import { canAccessArtisanRecord, resolveActor } from "@/lib/authz";
import { getOrderById, updateOrderPaymentStatus } from "@/lib/data/store";

export async function PATCH(
  req: Request,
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

  if (
    !actor.isAdminRole &&
    !(actor.session?.role === "artisan" && canAccessArtisanRecord(actor, order.artisan_id))
  ) {
    return NextResponse.json(
      { error: "Only the owning artisan or an admin can update payment status." },
      { status: 403 }
    );
  }

  const body = (await req.json().catch(() => ({}))) as {
    payment_status?: string;
    payment_reference?: string;
  };
  const nextStatus = body.payment_status;
  if (
    nextStatus !== "pending" &&
    nextStatus !== "verification_pending" &&
    nextStatus !== "paid" &&
    nextStatus !== "failed"
  ) {
    return NextResponse.json(
      { error: "Invalid payment_status. Use pending, verification_pending, paid, or failed." },
      { status: 400 }
    );
  }

  const updated = await updateOrderPaymentStatus(id, nextStatus, body.payment_reference);
  if (!updated) {
    return NextResponse.json({ error: "Could not update payment status." }, { status: 500 });
  }

  return NextResponse.json({ order: updated });
}
