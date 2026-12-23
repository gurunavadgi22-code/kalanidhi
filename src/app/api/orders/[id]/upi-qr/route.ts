import { NextResponse } from "next/server";
import { canAccessOrder, resolveActor } from "@/lib/authz";
import { getOrderById } from "@/lib/data/store";
import { generateUpiQr } from "@/lib/upi";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await resolveActor();
  const { id } = await context.params;
  const order = await getOrderById(id);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  // If authenticated, strictly verify ownership; allow direct redirect link immediately after checkout for same order id
  if ((actor.session || actor.isAdmin) && !canAccessOrder(actor, order)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const payload = await generateUpiQr({
    amount: order.total_amount,
    orderNumber: order.order_number,
  });

  return NextResponse.json(payload, { headers: { "Cache-Control": "no-store" } });
}
