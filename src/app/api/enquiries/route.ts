import { NextResponse } from "next/server";
import { createEnquiry, listEnquiries } from "@/lib/data/store";
import { logActivity } from "@/lib/activity-log";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const buyerPhone = url.searchParams.get("buyer_phone") || undefined;
  const enquiries = await listEnquiries({ buyer_phone: buyerPhone });
  return NextResponse.json({ enquiries });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      product_id?: string;
      buyer_phone?: string;
      message?: string;
    };

    const buyerPhone = (body.buyer_phone || "").replace(/\D/g, "");
    if (!body.product_id || buyerPhone.length < 10) {
      return NextResponse.json(
        { error: "product_id and valid 10-digit buyer_phone are required." },
        { status: 400 }
      );
    }

    const enquiry = await createEnquiry({
      product_id: body.product_id,
      buyer_phone: buyerPhone.slice(-10),
      message: body.message || "Interested in this handcrafted item.",
    });

    void logActivity({
      phone: enquiry.buyer_phone,
      role: "buyer",
      eventType: "enquiry",
      meta: { product_id: enquiry.product_id },
    });

    return NextResponse.json({ enquiry }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create enquiry" },
      { status: 500 }
    );
  }
}
