"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import { CustomerPortalLayout } from "@/components/CustomerPortalNav";
import type { WishlistItemExt } from "@/lib/types-v2";

export default function CustomerWishlistPage() {
  const [items, setItems] = useState<WishlistItemExt[]>([]);
  const [unauth, setUnauth] = useState(false);

  const load = async () => {
    const res = await fetch("/api/v2/wishlist", { cache: "no-store" });
    if (res.status === 401) {
      setUnauth(true);
      return;
    }
    const d = (await res.json()) as { items?: WishlistItemExt[] };
    setItems(d.items || []);
  };

  useEffect(() => {
    void load();
  }, []);

  const remove = async (productId: string) => {
    const res = await fetch("/api/v2/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_id: productId }),
    });
    const d = (await res.json()) as { items?: WishlistItemExt[] };
    if (d.items) setItems(d.items);
  };

  return (
    <CustomerPortalLayout title="Wishlist" subtitle="Saved handmade favorites.">
      {unauth ? (
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-8 text-center">
          <Link href="/login" className="inline-flex min-h-12 items-center rounded-full bg-[#B85A3A] px-6 text-sm font-bold text-white">
            Login to view Wishlist
          </Link>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-8 text-center text-[#685547]">
          <Heart className="mx-auto mb-2 h-9 w-9 text-[#B85A3A]/50" />
          No saved items yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {items.map((w) => (
            <div key={w.id} className="flex items-center gap-3 rounded-2xl border border-[#E5DACA] bg-white p-4">
              <img
                src={w.product?.images?.[0] || "/images/crafts/indigo-saree.svg"}
                alt={w.product?.title_en || w.product_id}
                className="h-16 w-16 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <Link href={`/product/${w.product_id}`} className="block truncate font-bold text-[#2B1D14]">
                  {w.product?.title_en || w.product_id}
                </Link>
                <p className="text-sm font-semibold text-[#1F3A5F]">
                  ₹{Number(w.product?.artisan_final_price ?? w.product?.price_min ?? 0).toLocaleString("en-IN")}
                </p>
              </div>
              <button
                type="button"
                aria-label="Remove from wishlist"
                onClick={() => void remove(w.product_id)}
                className="flex h-10 w-10 items-center justify-center rounded-full text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </CustomerPortalLayout>
  );
}
