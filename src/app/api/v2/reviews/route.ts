import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-v2";
import { createReview, listReviewsForProduct } from "@/lib/data/marketplace-store";
import { sanitizeText, validateFullName } from "@/lib/validation";

export async function GET(req: Request) {
  const productId = new URL(req.url).searchParams.get("product_id") || "";
  if (!productId) return NextResponse.json({ reviews: [] });
  return NextResponse.json({ reviews: await listReviewsForProduct(productId) });
}

export async function POST(req: Request) {
  const session = await getSessionUser();
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const productId = typeof body.product_id === "string" ? body.product_id : "";
  const comment = sanitizeText(typeof body.comment === "string" ? body.comment : "", 600);
  const rating = Number(body.rating);
  const nameRes = validateFullName(body.customer_name || session?.full_name || "");

  if (!productId) return NextResponse.json({ error: "product_id is required." }, { status: 400 });
  if (!nameRes.ok) return NextResponse.json({ error: nameRes.error }, { status: 400 });
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Rating must be between 1 and 5." }, { status: 400 });
  }
  if (comment.length < 3) {
    return NextResponse.json({ error: "Please write a short review comment." }, { status: 400 });
  }

  const review = await createReview({
    product_id: productId,
    customer_profile_id: session?.id || null,
    customer_name: nameRes.value!,
    rating,
    comment,
  });
  return NextResponse.json({ review }, { status: 201 });
}
