"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { CustomerPortalLayout } from "@/components/CustomerPortalNav";
import { useApp } from "@/context/AppContext";
import type { CartItemExt } from "@/lib/types-v2";

export default function CustomerCartPage() {
  const { refreshCartCount } = useApp();
  const [items, setItems] = useState<CartItemExt[]>([]);
  const [loading, setLoading] = useState(true);
  const [unauth, setUnauth] = useState(false);
  const [error, setError] = useState("");

  const loadCart = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/v2/cart", { cache: "no-store" });
    if (res.status === 401) {
      setUnauth(true);
      setLoading(false);
      return;
    }
    const data = (await res.json()) as { items?: CartItemExt[] };
    setItems(data.items || []);
    setLoading(false);
    await refreshCartCount();
  }, [refreshCartCount]);

  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  const updateQty = async (productId: string, quantity: number) => {
    setError("");
    const res = await fetch("/api/v2/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_id: productId, quantity }),
    });
    const data = (await res.json()) as { items?: CartItemExt[]; error?: string };
    if (!res.ok) setError(data.error || "Could not update quantity.");
    if (data.items) setItems(data.items);
    await refreshCartCount();
  };

  const subtotal = items.reduce(
    (sum, i) => sum + (Number(i.product?.artisan_final_price ?? i.product?.price_min) || 0) * i.quantity,
    0
  );

  return (
    <CustomerPortalLayout title="My Cart" subtitle="Review handmade items before checkout.">
      {unauth ? (
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-8 text-center space-y-3">
          <p className="text-[#685547]">Please login to save and manage your cart.</p>
          <Link href="/login" className="inline-flex min-h-12 items-center rounded-full bg-[#B85A3A] px-6 text-sm font-bold text-white">
            Login
          </Link>
        </div>
      ) : loading ? (
        <div className="h-32 animate-pulse rounded-3xl bg-[#EAE0D2]" />
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-10 text-center space-y-3">
          <ShoppingBag className="mx-auto h-10 w-10 text-[#685547]/60" />
          <p className="font-semibold text-[#685547]">Your cart is empty.</p>
          <Link href="/marketplace" className="inline-flex min-h-12 items-center rounded-full bg-[#B85A3A] px-6 text-sm font-bold text-white">
            Explore Marketplace
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
          {items.map((item) => {
            const price = Number(item.product?.artisan_final_price ?? item.product?.price_min) || 0;
            return (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-3xl border border-[#E5DACA] bg-white p-4 sm:flex-row sm:items-center"
              >
                <img
                  src={item.product?.images?.[0] || "/images/crafts/indigo-saree.svg"}
                  alt={item.product?.title_en || item.product_id}
                  className="h-20 w-20 rounded-2xl object-cover border border-[#E5DACA]"
                />
                <div className="min-w-0 flex-1">
                  <Link href={`/product/${item.product_id}`} className="font-bold text-[#2B1D14] hover:text-[#B85A3A]">
                    {item.product?.title_en || item.product_id}
                  </Link>
                  <p className="text-sm font-semibold text-[#1F3A5F]">₹{price.toLocaleString("en-IN")} each</p>
                  <p className="text-xs text-[#685547]">Stock available: {item.available_stock ?? "—"}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => void updateQty(item.product_id, item.quantity - 1)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5DACA] bg-[#FAF6F0]"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-8 text-center font-bold">{item.quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => void updateQty(item.product_id, item.quantity + 1)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5DACA] bg-[#FAF6F0]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Remove item"
                    onClick={() => void updateQty(item.product_id, 0)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}

          <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-[#2C5E3B]/30 bg-[#EEF6F0] p-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase text-[#2C5E3B]">Cart Subtotal</p>
              <p className="text-2xl font-extrabold text-[#2B1D14]">₹{subtotal.toLocaleString("en-IN")}</p>
            </div>
            <Link
              href="/customer/checkout"
              className="inline-flex min-h-13 items-center rounded-full bg-[#2C5E3B] px-8 py-3 text-base font-bold text-white shadow"
            >
              Proceed to Checkout →
            </Link>
          </div>
        </div>
      )}
    </CustomerPortalLayout>
  );
}
