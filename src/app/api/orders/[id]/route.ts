import { NextResponse } from "next/server";
import { findArtisanByPhoneOrName, getOrderById, updateOrderStatus } from "@/lib/data/store";
import { getCurrentUser } from "@/lib/auth";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import type { OrderStatus } from "@/lib/types";

const ALLOWED_ORDER_STATUSES: OrderStatus[] = [
  "placed",
  "confirmed",
  "shipped",
  "out_for_delivery",
  "delivered",
];

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const order = await getOrderById(id);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  return NextResponse.json({ order });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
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

    const [isAdmin, sessionUser] = await Promise.all([
      isAdminAuthenticated(),
      getCurrentUser(),
    ]);

    if (!isAdmin) {
      if (!sessionUser || sessionUser.role !== "artisan") {
        return NextResponse.json(
          { error: "Only the artisan owning this product or an admin can update order status." },
          { status: 403 }
        );
      }
      const artisan = await findArtisanByPhoneOrName(sessionUser.phone, sessionUser.full_name);
      if (!artisan || artisan.id !== existing.artisan_id) {
        return NextResponse.json(
          { error: "You do not own this order's product." },
          { status: 403 }
        );
      }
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
