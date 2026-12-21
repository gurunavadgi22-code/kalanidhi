"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Heart,
  Package,
  PackageCheck,
  Search,
  ShoppingCart,
  Sparkles,
  Store,
  Truck,
} from "lucide-react";
import { CustomerPortalLayout } from "@/components/CustomerPortalNav";
import { useApp } from "@/context/AppContext";
import { openKalaaAI } from "@/lib/utils/ai-events";
import type { ExtendedOrder, BulkOrderRequestExt } from "@/lib/types-v2";
import type { Category, ProductWithArtisan } from "@/lib/types";

export default function CustomerDashboardPage() {
  const router = useRouter();
  const { sessionUser, cartCount, refreshCartCount } = useApp();

  const [orders, setOrders] = useState<ExtendedOrder[]>([]);
  const [bulk, setBulk] = useState<BulkOrderRequestExt[]>([]);
  const [products, setProducts] = useState<ProductWithArtisan[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [wishCount, setWishCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [toast, setToast] = useState("");
  const [unauth, setUnauth] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/products").then((r) => r.json()),
      fetch("/api/categories").then((r) => r.json()),
      fetch("/api/v2/orders").then((r) => (r.status === 401 ? null : r.json())),
      fetch("/api/v2/bulk-requests").then((r) => (r.status === 401 ? null : r.json())),
      fetch("/api/v2/wishlist").then((r) => (r.status === 401 ? null : r.json())),
    ])
      .then(([pData, cData, oData, bData, wData]) => {
        setProducts(pData.products || []);
        setCategories(cData.categories || []);
        if (!oData) {
          setUnauth(true);
          return;
        }
        setOrders(oData.orders || []);
        setBulk(bData?.requests || []);
        setWishCount((wData?.items || []).length);
      })
      .catch(() => {});
  }, []);

  const addToCart = async (productId: string) => {
    const res = await fetch("/api/v2/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_id: productId, quantity: 1 }),
    });
    if (res.ok) {
      await refreshCartCount();
      setToast("Added to your cart!");
      window.setTimeout(() => setToast(""), 2400);
    }
  };

  const activeOrder = orders.find((o) => !["delivered", "cancelled", "rejected"].includes(o.status));
  const recommended = products.slice(0, 4);
  const recentlyViewed = products.slice(4, 8);

  if (unauth) {
    return (
      <CustomerPortalLayout title="Customer Shopping Dashboard" subtitle="Sign in to unlock personalized orders, cart, wishlist, and quotations.">
        <div className="rounded-3xl border border-[#E6DAC8] bg-white p-10 text-center space-y-4 shadow-sm">
          <Store className="mx-auto h-12 w-12 text-[#B85A3A]" />
          <h2 className="font-display text-2xl font-bold text-[#2B1D14]">Your Handmade Shopping Hub</h2>
          <p className="mx-auto max-w-md text-sm text-[#685547]">
            Log in or create a free customer account to track real orders, save favorites, and request wholesale quotes.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/login" className="inline-flex min-h-12 items-center rounded-full bg-[#B85A3A] px-7 text-sm font-bold text-white shadow">
              Customer Login
            </Link>
            <Link href="/signup" className="inline-flex min-h-12 items-center rounded-full border-2 border-[#2C5E3B] px-7 text-sm font-bold text-[#2C5E3B]">
              Create Account
            </Link>
          </div>
        </div>
      </CustomerPortalLayout>
    );
  }

  return (
    <CustomerPortalLayout
      title={`Welcome back, ${sessionUser?.full_name || "Shopper"}`}
      subtitle="Discover authentic Indian village crafts picked from our live marketplace."
    >
      {toast && (
        <div role="status" className="rounded-2xl bg-[#2C5E3B] px-4 py-2.5 text-sm font-semibold text-white">
          {toast}
        </div>
      )}

      {/* Large Product Search Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          router.push(searchTerm.trim() ? `/marketplace?q=${encodeURIComponent(searchTerm.trim())}` : "/marketplace");
        }}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#685547]" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search sarees, pottery, bamboo lamps, Kasuti embroidery..."
            className="min-h-14 w-full rounded-full border border-[#DFD2BE] bg-white pl-12 pr-4 text-base text-[#2B1D14] shadow-sm focus:border-[#B85A3A]"
          />
        </div>
        <button
          type="submit"
          className="min-h-14 rounded-full bg-[#B85A3A] px-8 text-base font-bold text-white shadow transition hover:bg-[#974327]"
        >
          Search
        </button>
      </form>

      {/* Quick Shopping Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Active Orders", value: orders.length, icon: PackageCheck, href: "/customer/orders", tint: "text-[#2C5E3B]" },
          { label: "My Cart", value: cartCount, icon: ShoppingCart, href: "/customer/cart", tint: "text-[#B85A3A]" },
          { label: "Wishlist", value: wishCount, icon: Heart, href: "/customer/wishlist", tint: "text-[#B85A3A]" },
          { label: "Bulk Quotes", value: bulk.length, icon: Package, href: "/customer/bulk-orders", tint: "text-[#1F3A5F]" },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.label}
              href={s.href}
              className="rounded-3xl border border-[#E6DAC8] bg-white p-4 shadow-sm transition hover:border-[#B85A3A]"
            >
              <Icon className={`h-5 w-5 ${s.tint}`} />
              <p className="mt-2 text-2xl font-extrabold text-[#2B1D14]">{s.value}</p>
              <p className="text-xs font-semibold text-[#685547]">{s.label}</p>
            </Link>
          );
        })}
      </div>

      {/* Current Order Status Banner */}
      {activeOrder && (
        <Link
          href={`/customer/orders/${activeOrder.id}/track`}
          className="flex flex-col gap-3 rounded-3xl border border-[#2C5E3B]/30 bg-[#EEF5EF] p-5 transition hover:border-[#2C5E3B] sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#2C5E3B] text-white">
              <Truck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#2C5E3B]">
                Current Order · {activeOrder.order_number}
              </p>
              <p className="font-bold text-[#2B1D14]">
                {activeOrder.product?.title_en || activeOrder.product_id}
              </p>
              <p className="text-xs text-[#4F6B57]">
                Status: <strong className="capitalize">{activeOrder.status.replace(/_/g, " ")}</strong> · {activeOrder.payment_method} ({activeOrder.payment_status})
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-sm font-bold text-[#2C5E3B]">
            Track Order <ArrowRight className="h-4 w-4" />
          </span>
        </Link>
      )}

      {/* Popular Artisan Categories */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold text-[#2B1D14]">Popular Artisan Categories</h2>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/marketplace?category=${encodeURIComponent(cat.id)}`}
              className="inline-flex min-h-11 items-center rounded-full border border-[#DFD2BE] bg-white px-5 text-sm font-bold text-[#2B1D14] transition hover:border-[#B85A3A] hover:text-[#B85A3A]"
            >
              {cat.name_en}
            </Link>
          ))}
        </div>
      </section>

      {/* Recommended Handmade Products */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#2B1D14]">Recommended For You</h2>
          <Link href="/marketplace" className="text-sm font-bold text-[#B85A3A] hover:underline">
            Explore all →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {recommended.map((p) => {
            const price = Number(p.artisan_final_price ?? p.price_min);
            return (
              <div key={p.id} className="flex flex-col overflow-hidden rounded-3xl border border-[#E6DAC8] bg-white shadow-sm">
                <Link href={`/product/${p.id}`} className="aspect-[4/3] overflow-hidden bg-[#F1E9DD]">
                  <img
                    src={p.images?.[0] || "/images/crafts/indigo-saree.svg"}
                    alt={p.title_en}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </Link>
                <div className="flex flex-1 flex-col gap-1.5 p-3.5">
                  <Link href={`/product/${p.id}`} className="line-clamp-1 text-sm font-bold text-[#2B1D14]">
                    {p.title_en}
                  </Link>
                  <p className="text-sm font-extrabold text-[#1F3A5F]">₹{price.toLocaleString("en-IN")}</p>
                  <button
                    type="button"
                    onClick={() => void addToCart(p.id)}
                    className="mt-auto inline-flex min-h-10 items-center justify-center gap-1 rounded-full bg-[#B85A3A] text-xs font-bold text-white hover:bg-[#974327]"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" /> Add to Cart
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recently Viewed / Explore More */}
      {recentlyViewed.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-[#2B1D14]">Recently Featured Crafts</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {recentlyViewed.map((p) => (
              <Link
                key={p.id}
                href={`/product/${p.id}`}
                className="flex items-center gap-3 rounded-2xl border border-[#E6DAC8] bg-white p-2.5 hover:border-[#B85A3A]"
              >
                <img
                  src={p.images?.[0] || "/images/crafts/indigo-saree.svg"}
                  alt={p.title_en}
                  loading="lazy"
                  className="h-12 w-12 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#2B1D14]">{p.title_en}</p>
                  <p className="text-xs font-semibold text-[#1F3A5F]">
                    ₹{Number(p.artisan_final_price ?? p.price_min).toLocaleString("en-IN")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Dual Shortcut Cards: Bulk + AI Shopping Assistant */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-[#E6DAC8] bg-[#FDF2EC] p-6 space-y-3">
          <Package className="h-7 w-7 text-[#B85A3A]" />
          <h3 className="font-display text-xl font-bold text-[#2B1D14]">Need Bulk Quantities?</h3>
          <p className="text-sm text-[#685547]">
            Request official quotes (10+ pieces) for weddings, hotels, retail stores, or corporate gifts.
          </p>
          <Link href="/bulk-orders" className="inline-flex min-h-11 items-center rounded-full bg-[#B85A3A] px-5 text-sm font-bold text-white">
            Request Bulk Quote →
          </Link>
        </div>

        <div className="rounded-3xl border border-[#CBE0D2] bg-[#EEF5EF] p-6 space-y-3">
          <Sparkles className="h-7 w-7 text-[#2C5E3B]" />
          <h3 className="font-display text-xl font-bold text-[#1B3B28]">AI Shopping Assistant</h3>
          <p className="text-sm text-[#4F6B57]">
            Ask Kalaa AI to find handmade gifts under ₹500 or check your order status in Kannada, Hindi, Marathi, or English.
          </p>
          <button
            type="button"
            onClick={() => openKalaaAI("Show handmade products under ₹500")}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#2C5E3B] px-5 text-sm font-bold text-white"
          >
            <Sparkles className="h-4 w-4" /> Ask Kalaa AI
          </button>
        </div>
      </div>

      {/* Recent Purchases */}
      <section className="rounded-3xl border border-[#E6DAC8] bg-white p-5 shadow-sm space-y-3">
        <h2 className="font-display text-xl font-bold text-[#2B1D14]">Recent Purchases</h2>
        {orders.length === 0 ? (
          <p className="rounded-2xl bg-[#FAF6F0] p-5 text-center text-sm text-[#685547]">
            You haven&apos;t placed an order yet. Start exploring authentic crafts above!
          </p>
        ) : (
          <div className="divide-y divide-[#F1E9DD]">
            {orders.slice(0, 5).map((o) => (
              <Link
                key={o.id}
                href={`/customer/orders/${o.id}/track`}
                className="flex flex-wrap items-center justify-between gap-2 py-3 hover:text-[#B85A3A]"
              >
                <div>
                  <span className="font-mono text-xs font-bold text-[#1F3A5F]">{o.order_number}</span>
                  <p className="text-sm font-bold text-[#2B1D14]">{o.product?.title_en || o.product_id}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-extrabold text-[#2B1D14]">₹{o.total_amount.toLocaleString("en-IN")}</p>
                  <span className="text-xs font-semibold capitalize text-[#2C5E3B]">{o.status.replace(/_/g, " ")}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </CustomerPortalLayout>
  );
}
