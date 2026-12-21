import { NextResponse } from "next/server";
import { createEnquiry, listEnquiries } from "@/lib/data/store";
import { canAccessArtisanRecord, resolveActor } from "@/lib/authz";
import { logActivity } from "@/lib/activity-log";
import { validateIndianPhone } from "@/lib/validation";

export async function GET() {
  const actor = await resolveActor();
  if (!actor.session && !actor.isAdmin) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const all = await listEnquiries();
  if (actor.isAdminRole) {
    return NextResponse.json({ enquiries: all });
  }
  if (actor.session?.role === "artisan") {
    const scoped = all.filter((e) =>
      canAccessArtisanRecord(actor, e.artisan?.id || e.product?.artisan_id)
    );
    return NextResponse.json({ enquiries: scoped });
  }
  const own = all.filter((e) => actor.userPhone && e.buyer_phone === actor.userPhone);
  return NextResponse.json({ enquiries: own });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      product_id?: string;
      buyer_phone?: string;
      message?: string;
    };

    const phoneRes = validateIndianPhone(body.buyer_phone || "");
    if (!body.product_id || !phoneRes.ok) {
      return NextResponse.json(
        { error: "product_id and valid 10-digit Indian mobile number are required." },
        { status: 400 }
      );
    }

    const enquiry = await createEnquiry({
      product_id: body.product_id,
      buyer_phone: phoneRes.value!,
      message: (body.message || "Interested in this handcrafted item.").slice(0, 600),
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
