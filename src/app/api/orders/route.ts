import { NextResponse } from "next/server";
import { createOrder, listOrders } from "@/lib/data/store";
import { getCurrentUser } from "@/lib/auth";
import { logActivity } from "@/lib/activity-log";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const customerPhone = url.searchParams.get("customer_phone") || undefined;
  const artisanId = url.searchParams.get("artisan_id") || undefined;
  const sessionUser = await getCurrentUser();

  const orders = await listOrders({
    customer_phone: customerPhone || (sessionUser?.role === "customer" ? sessionUser.phone : undefined),
    artisan_id: artisanId,
  });

  return NextResponse.json({ orders });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      product_id?: string;
      customer_phone?: string;
      customer_name?: string;
      quantity?: number;
      delivery_address?: string | null;
      delivery_lat?: number | null;
      delivery_lng?: number | null;
    };

    const cleanPhone = (body.customer_phone || "").replace(/\D/g, "").slice(-10);
    if (!body.product_id || cleanPhone.length < 10) {
      return NextResponse.json(
        { error: "product_id and valid 10-digit customer_phone are required." },
        { status: 400 }
      );
    }

    const order = await createOrder({
      product_id: body.product_id,
      customer_phone: cleanPhone,
      customer_name: body.customer_name || "Customer",
      quantity: Math.max(1, Math.round(Number(body.quantity) || 1)),
      delivery_address: body.delivery_address || null,
      delivery_lat: body.delivery_lat ?? null,
      delivery_lng: body.delivery_lng ?? null,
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
