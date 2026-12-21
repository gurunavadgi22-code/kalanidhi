import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-v2";
import { clearCart, getCartItems, upsertCartItem } from "@/lib/data/marketplace-store";
import { validateQuantity } from "@/lib/validation";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in to view your cart." }, { status: 401 });
  const items = await getCartItems(user.id);
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in to add items to your cart." }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const productId = typeof body.product_id === "string" ? body.product_id : "";
  if (!productId) return NextResponse.json({ error: "product_id is required." }, { status: 400 });

  const qty = Number(body.quantity ?? 1);
  if (qty === 0) {
    const res = await upsertCartItem(user.id, productId, 0);
    return NextResponse.json(res);
  }
  const qRes = validateQuantity(qty, 1, 1000);
  if (!qRes.ok) return NextResponse.json({ error: qRes.error }, { status: 400 });

  const result = await upsertCartItem(user.id, productId, qRes.value!);
  if (!result.ok) return NextResponse.json({ error: result.error, items: result.items }, { status: 409 });
  return NextResponse.json(result);
}

export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await clearCart(user.id);
  return NextResponse.json({ ok: true, items: [] });
}
