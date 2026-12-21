"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { ReviewRecord } from "@/lib/types-v2";

export function ProductExtras({ productId }: { productId: string }) {
  const { sessionUser, refreshCartCount } = useApp();
  const [cartMsg, setCartMsg] = useState("");
  const [wishlisted, setWishlisted] = useState(false);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewerName, setReviewerName] = useState(sessionUser?.full_name || "");
  const [reviewMsg, setReviewMsg] = useState("");

  useEffect(() => {
    fetch(`/api/v2/reviews?product_id=${encodeURIComponent(productId)}`)
      .then((r) => r.json())
      .then((d) => setReviews(d.reviews || []))
      .catch(() => {});
  }, [productId]);

  const addToCart = async () => {
    setCartMsg("");
    const res = await fetch("/api/v2/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_id: productId, quantity: 1 }),
    });
    const d = (await res.json()) as { error?: string };
    if (res.status === 401) {
      setCartMsg("Please login first to add items to your cart.");
      return;
    }
    if (!res.ok) {
      setCartMsg(d.error || "Could not add to cart.");
      return;
    }
    setCartMsg("Added to cart!");
    await refreshCartCount();
  };

  const toggleWishlist = async () => {
    setCartMsg("");
    const res = await fetch("/api/v2/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_id: productId }),
    });
    if (res.status === 401) {
      setCartMsg("Please login first to save favorites.");
      return;
    }
    const d = (await res.json()) as { wishlisted?: boolean };
    setWishlisted(Boolean(d.wishlisted));
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewMsg("");
    const res = await fetch("/api/v2/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        product_id: productId,
        customer_name: reviewerName || sessionUser?.full_name || "",
        rating,
        comment,
      }),
    });
    const d = (await res.json()) as { review?: ReviewRecord; error?: string };
    if (!res.ok || !d.review) {
      setReviewMsg(d.error || "Could not submit review.");
      return;
    }
    setReviews((prev) => [d.review!, ...prev]);
    setComment("");
    setReviewMsg("Thank you! Your review has been posted.");
  };

  return (
    <div className="space-y-6">
      {/* Add to Cart & Wishlist bar */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => void addToCart()}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border-2 border-[#2B1D14] bg-white px-5 text-sm font-bold text-[#2B1D14] transition hover:bg-[#2B1D14] hover:text-white"
        >
          <ShoppingCart className="h-4 w-4" aria-hidden="true" />
          Add to Cart
        </button>
        <button
          type="button"
          onClick={() => void toggleWishlist()}
          aria-pressed={wishlisted}
          className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 px-5 text-sm font-bold transition ${
            wishlisted
              ? "border-[#B85A3A] bg-[#B85A3A] text-white"
              : "border-[#E5DACA] bg-white text-[#2B1D14] hover:border-[#B85A3A]"
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} aria-hidden="true" />
          {wishlisted ? "Saved" : "Wishlist"}
        </button>
        <Link
          href="/customer/cart"
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#FAF6F0] px-4 text-sm font-bold text-[#1F3A5F] border border-[#E5DACA]"
        >
          View Cart →
        </Link>
      </div>
      {cartMsg && <p className="text-sm font-semibold text-[#2C5E3B]">{cartMsg}</p>}

      {/* Real Customer Reviews */}
      <section className="space-y-4 rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm">
        <h2 className="font-display text-xl font-bold text-[#2B1D14]">
          Customer Reviews ({reviews.length})
        </h2>

        <form onSubmit={submitReview} className="space-y-3 rounded-2xl bg-[#FAF6F0] p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              required
              placeholder="Your name"
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              className="min-h-11 rounded-xl border border-[#E5DACA] bg-white px-3 text-sm"
            />
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              aria-label="Rating"
              className="min-h-11 rounded-xl border border-[#E5DACA] bg-white px-3 text-sm font-semibold"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} Star{n > 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </div>
          <textarea
            required
            rows={2}
            placeholder="Share your honest experience with this handmade craft..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full rounded-xl border border-[#E5DACA] bg-white p-3 text-sm"
          />
          <button
            type="submit"
            className="min-h-11 rounded-full bg-[#1F3A5F] px-5 text-xs font-bold text-white"
          >
            Submit Review
          </button>
          {reviewMsg && <p className="text-xs font-semibold text-[#2C5E3B]">{reviewMsg}</p>}
        </form>

        {reviews.length === 0 ? (
          <p className="text-sm text-[#685547]">No reviews yet — be the first to review this craft.</p>
        ) : (
          <div className="space-y-2.5">
            {reviews.map((r) => (
              <div key={r.id} className="rounded-2xl border border-[#EFE5D8] p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#2B1D14]">{r.customer_name}</span>
                  <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#C98A1A]">
                    <Star className="h-3.5 w-3.5 fill-current" /> {r.rating}/5
                  </span>
                </div>
                <p className="text-sm text-[#685547]">{r.comment}</p>
                {r.verified_purchase && (
                  <span className="text-[11px] font-bold text-[#2C5E3B]">✓ Verified Purchase</span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
