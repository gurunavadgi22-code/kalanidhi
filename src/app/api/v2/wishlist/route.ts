import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-v2";
import { getWishlistItems, toggleWishlistItem } from "@/lib/data/marketplace-store";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in to view your wishlist." }, { status: 401 });
  const items = await getWishlistItems(user.id);
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in to save favorites." }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const productId = typeof body.product_id === "string" ? body.product_id : "";
  if (!productId) return NextResponse.json({ error: "product_id is required." }, { status: 400 });
  const result = await toggleWishlistItem(user.id, productId);
  return NextResponse.json(result);
}
