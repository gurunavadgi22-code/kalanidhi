import { NextResponse } from "next/server";
import { canAccessOrder, resolveActor } from "@/lib/authz";
import { getOrderById, submitOrderUpiUtr } from "@/lib/data/store";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await resolveActor();
  const { id } = await context.params;
  const order = await getOrderById(id);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if ((actor.session || actor.isAdmin) && !canAccessOrder(actor, order)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const body = (await req.json().catch(() => ({}))) as { utr?: string };
  const result = await submitOrderUpiUtr(id, body.utr || "");
  if (result.error || !result.order) {
    return NextResponse.json({ error: result.error || "Could not submit UTR." }, { status: 400 });
  }

  return NextResponse.json({ order: result.order });
}
