import { NextResponse } from "next/server";
import { canAccessArtisanRecord, resolveActor } from "@/lib/authz";
import {
  getOrderById,
  updateOrderDelivery,
  verifyOrderDeliveryOtp,
} from "@/lib/data/store";
import type { DeliveryStatus } from "@/lib/types";

const VALID_DELIVERY: DeliveryStatus[] = [
  "packed",
  "dispatched",
  "in_transit",
  "out_for_delivery",
  "delivered",
];

export async function PATCH(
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

  if (
    !actor.isAdminRole &&
    !(actor.session?.role === "artisan" && canAccessArtisanRecord(actor, existing.artisan_id))
  ) {
    return NextResponse.json(
      { error: "Only the owning artisan or an admin can update delivery details." },
      { status: 403 }
    );
  }

  const body = (await req.json().catch(() => ({}))) as {
    delivery_status?: string;
    delivery_partner?: string;
    tracking_number?: string;
    verify_otp?: string;
  };

  if (typeof body.verify_otp === "string") {
    const res = await verifyOrderDeliveryOtp(id, body.verify_otp);
    if (res.error || !res.order) {
      return NextResponse.json({ error: res.error || "OTP verification failed." }, { status: 400 });
    }
    return NextResponse.json({ order: res.order });
  }

  const nextStatus = body.delivery_status as DeliveryStatus;
  if (!VALID_DELIVERY.includes(nextStatus)) {
    return NextResponse.json(
      { error: "Invalid delivery_status. Use packed, dispatched, in_transit, out_for_delivery, or delivered." },
      { status: 400 }
    );
  }

  const updated = await updateOrderDelivery(id, {
    delivery_status: nextStatus,
    delivery_partner: body.delivery_partner,
    tracking_number: body.tracking_number,
  });
  if (!updated) {
    return NextResponse.json({ error: "Could not update delivery." }, { status: 500 });
  }

  return NextResponse.json({ order: updated });
}
