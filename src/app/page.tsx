"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Heart,
  MapPin,
  Mic,
  Package,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Store,
  Users,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { openKalaaAI } from "@/lib/utils/ai-events";
import type { Artisan, ProductWithArtisan } from "@/lib/types";

const FEATURED_CATEGORIES = [
  { name: "Handicrafts", img: "/images/products/kasuti-runner.jpg", href: "/marketplace?category=embroidery" },
  { name: "Pottery", img: "/images/products/terracotta-matka.jpg", href: "/marketplace?category=terracotta" },
  { name: "Textiles", img: "/images/products/indigo-saree.jpg", href: "/marketplace?category=handloom-saree" },
  { name: "Wooden Crafts", img: "/images/products/wooden-toys.jpg", href: "/marketplace?category=wooden-craft" },
  { name: "Terracotta Diyas", img: "/images/products/terracotta-diyas.jpg", href: "/marketplace?category=terracotta" },
  { name: "Handmade Jewellery", img: "/images/products/silk-bangles.jpg", href: "/marketplace?category=handmade-jewellery" },
  { name: "Bamboo Products", img: "/images/products/bamboo-basket.jpg", href: "/marketplace?category=bamboo-craft" },
  { name: "Home Decor", img: "/images/products/bamboo-lamp.jpg", href: "/marketplace?category=home-decor" },
];

const BULK_SEGMENTS = [
  "Wholesale Buyers",
  "Hotels & Resorts",
  "Retail Shops",
  "Corporate Gifting",
  "Event Organisers",
];

export default function HomePage() {
  const { lang, refreshCartCount } = useApp();
  const isKn = lang === "kn-IN";

  const [products, setProducts] = useState<ProductWithArtisan[]>([]);
  const [artisans, setArtisans] = useState<Artisan[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState("");
  const [wishIds, setWishIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    Promise.all([
      fetch("/api/products").then((r) => r.json()),
      fetch("/api/artisans").then((r) => r.json()),
    ])
      .then(([pData, aData]) => {
        setProducts(pData.products || []);
        setArtisans(aData.artisans || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const flashMsg = (msg: string) => {
    setActionMsg(msg);
    window.setTimeout(() => setActionMsg(""), 2800);
  };

  const handleAddToCart = async (productId: string) => {
    const res = await fetch("/api/v2/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_id: productId, quantity: 1 }),
    });
    if (res.status === 401) {
      flashMsg("Please log in as a customer to add items to your cart.");
      return;
    }
    if (!res.ok) {
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      flashMsg(d.error || "Could not add item to cart.");
      return;
    }
    await refreshCartCount();
    flashMsg("Added to your shopping cart!");
  };

  const handleWishlist = async (productId: string) => {
    const res = await fetch("/api/v2/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_id: productId }),
    });
    if (res.status === 401) {
      flashMsg("Please log in to save favorites to your wishlist.");
      return;
    }
    const d = (await res.json()) as { wishlisted?: boolean };
    setWishIds((prev) => {
      const next = new Set(prev);
      if (d.wishlisted) next.add(productId);
      else next.delete(productId);
      return next;
    });
    flashMsg(d.wishlisted ? "Saved to Wishlist!" : "Removed from Wishlist.");
  };

  const featuredProducts = products.slice(0, 8);

  return (
    <div className="w-full">
      {/* Feedback toast */}
      {actionMsg && (
        <div
          role="status"
          className="fixed right-4 top-20 z-50 rounded-2xl border border-[#2C5E3B]/30 bg-[#1B3B28] px-5 py-3 text-sm font-semibold text-white shadow-xl"
        >
          {actionMsg}
        </div>
      )}

      {/* 1. FULL-WIDTH PREMIUM HERO */}
      <section className="relative overflow-hidden bg-[#211610] text-white">
        {/* Background craft editorial collage */}
        <div className="pointer-events-none absolute inset-0 grid grid-cols-2 opacity-40 sm:grid-cols-4">
          <img src="/images/products/indigo-saree.jpg" alt="" aria-hidden="true" className="h-full w-full object-cover" />
          <img src="/images/products/terracotta-matka.jpg" alt="" aria-hidden="true" className="h-full w-full object-cover" />
          <img src="/images/products/bamboo-lamp.jpg" alt="" aria-hidden="true" className="hidden h-full w-full object-cover sm:block" />
          <img src="/images/products/kasuti-runner.jpg" alt="" aria-hidden="true" className="hidden h-full w-full object-cover sm:block" />
        </div>
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(100deg, rgba(28,18,12,0.92) 0%, rgba(28,18,12,0.78) 52%, rgba(27,59,40,0.68) 100%)",
          }}
        />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#F6DFA2]/40 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#F6DFA2] backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Kalaasetu · ನಿಮ್ಮ ಕಲೆ, ನಿಮ್ಮ ಭಾಷೆ, ನಿಮ್ಮ ಮಾರುಕಟ್ಟೆ
            </span>

            <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Where Indian Craftsmanship Meets the World
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-[#EFE5D8] sm:text-lg">
              Discover authentic handmade treasures, support rural artisans and bring traditional craftsmanship into your everyday life.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/marketplace"
                className="inline-flex min-h-14 items-center gap-2 rounded-full bg-[#B85A3A] px-8 text-base font-bold text-white shadow-lg transition hover:bg-[#974327]"
              >
                <Store className="h-5 w-5" aria-hidden="true" />
                Explore Marketplace
              </Link>
              <Link
                href="/artisan/register"
                className="inline-flex min-h-14 items-center gap-2 rounded-full border-2 border-[#F6DFA2] bg-white/10 px-8 text-base font-bold text-white backdrop-blur transition hover:bg-[#F6DFA2] hover:text-[#211610]"
              >
                <Mic className="h-5 w-5" aria-hidden="true" />
                Become an Artisan
              </Link>
            </div>
          </div>

          <div className="hidden grid-cols-2 gap-4 lg:col-span-5 lg:grid">
            <div className="overflow-hidden rounded-3xl border border-white/20 bg-white/5 shadow-2xl">
              <img src="/images/products/indigo-saree.jpg" alt="Shahapur Indigo Handloom Saree" className="aspect-[4/5] w-full object-cover" />
            </div>
            <div className="mt-8 overflow-hidden rounded-3xl border border-white/20 bg-white/5 shadow-2xl">
              <img src="/images/products/terracotta-matka.jpg" alt="Khanapur Terracotta Craft" className="aspect-[4/5] w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED CATEGORIES (Ivory surface) */}
      <section className="bg-[#FAF6F0] py-16">
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-widest text-[#B85A3A]">
                Curated Heritage
              </span>
              <h2 className="font-display text-3xl font-bold text-[#2B1D14] sm:text-4xl">
                Featured Categories
              </h2>
            </div>
            <Link href="/marketplace" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1F3A5F] hover:underline">
              Browse all crafts <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {FEATURED_CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                href={cat.href}
                className="group overflow-hidden rounded-3xl border border-[#E5DACA] bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-[#B85A3A] hover:shadow-md"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#F1E9DD]">
                  <img
                    src={cat.img}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 p-4">
                  <span className="text-sm font-bold text-[#2B1D14] sm:text-base">{cat.name}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#B85A3A]" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS (Crisp White Band — real Supabase listings + actions) */}
      <section className="border-y border-[#E5DACA] bg-white py-16">
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-widest text-[#2C5E3B]">
                Live Marketplace Listings
              </span>
              <h2 className="font-display text-3xl font-bold text-[#2B1D14] sm:text-4xl">
                Featured Handmade Products
              </h2>
              <p className="text-sm text-[#685547]">
                Real products straight from verified village artisans — transparent pricing, zero middlemen.
              </p>
            </div>
            <Link href="/marketplace" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#B85A3A] hover:underline">
              Explore all ({products.length}) <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="aspect-[4/5] animate-pulse rounded-3xl bg-[#F1E9DD]" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => {
                const title = isKn ? product.title_kn : product.title_en;
                const price = Number(product.artisan_final_price ?? product.price_min);
                const wished = wishIds.has(product.id);
                return (
                  <article
                    key={product.id}
                    className="group flex flex-col overflow-hidden rounded-3xl border border-[#E5DACA] bg-[#FAF6F0] shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <div className="relative aspect-[4/5] overflow-hidden bg-[#F1E9DD]">
                      <Link href={`/product/${product.id}`} className="block h-full w-full">
                        <img
                          src={product.images?.[0] || "/images/products/indigo-saree.jpg"}
                          alt={title}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleWishlist(product.id)}
                        aria-label={`Save ${title} to wishlist`}
                        aria-pressed={wished}
                        className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border shadow-sm transition ${
                          wished
                            ? "border-[#B85A3A] bg-[#B85A3A] text-white"
                            : "border-white/70 bg-white/95 text-[#2B1D14] hover:text-[#B85A3A]"
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${wished ? "fill-current" : ""}`} />
                      </button>
                      <span className="absolute left-3 top-3 rounded-full bg-[#1B3B28]/90 px-2.5 py-1 text-[11px] font-bold text-white">
                        {product.status === "published" ? "Available" : product.status}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col gap-2 p-4">
                      <Link href={`/product/${product.id}`} className="line-clamp-2 text-base font-bold text-[#2B1D14] hover:text-[#B85A3A]">
                        {title}
                      </Link>
                      <p className="truncate text-xs font-medium text-[#685547]">
                        by {product.artisan?.name || "Belagavi Artisan"} · {product.artisan?.place || "Belagavi"}
                      </p>
                      <p className="text-lg font-extrabold text-[#1F3A5F]">
                        ₹{price.toLocaleString("en-IN")}
                      </p>

                      <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
                        <Link
                          href={`/product/${product.id}`}
                          className="inline-flex min-h-10 items-center justify-center rounded-full border border-[#D8CBB8] bg-white px-2 text-xs font-bold text-[#2B1D14] hover:border-[#B85A3A]"
                        >
                          View Product
                        </Link>
                        <button
                          type="button"
                          onClick={() => void handleAddToCart(product.id)}
                          className="inline-flex min-h-10 items-center justify-center gap-1 rounded-full bg-[#B85A3A] px-2 text-xs font-bold text-white hover:bg-[#974327]"
                        >
                          <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4. MEET OUR ARTISANS (Warm Sand Band) */}
      <section className="bg-[#F3EBE0] py-16">
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-widest text-[#B85A3A]">
                Makers Behind the Craft
              </span>
              <h2 className="font-display text-3xl font-bold text-[#2B1D14] sm:text-4xl">
                Meet Our Artisans
              </h2>
            </div>
            <Link href="/artisans" className="text-sm font-bold text-[#1F3A5F] hover:underline">
              Explore all artisans →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {artisans.slice(0, 3).map((art) => (
              <Link
                key={art.id}
                href={`/artisan/${art.id}`}
                className="flex flex-col gap-4 rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm transition hover:border-[#B85A3A] hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={art.profile_photo_url}
                    alt={art.name}
                    loading="lazy"
                    className="h-20 w-20 shrink-0 rounded-full border-4 border-[#FAF6F0] object-cover shadow"
                  />
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-bold text-[#2B1D14]">{art.name}</h3>
                    <p className="truncate text-sm font-semibold text-[#B85A3A]">{art.craft}</p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-[#685547]">
                      <MapPin className="h-3.5 w-3.5" /> {art.place}
                    </p>
                  </div>
                </div>
                <p className="line-clamp-2 text-sm text-[#685547]">{art.skills}</p>
                <div className="mt-auto flex items-center justify-between border-t border-[#F1E9DD] pt-3 text-xs font-bold text-[#2C5E3B]">
                  <span className="inline-flex items-center gap-1">
                    <Award className="h-4 w-4" /> {art.experience} yrs experience
                  </span>
                  <span className="text-[#1F3A5F]">View Studio →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. BULK ORDERS (Deep Forest Green Band) */}
      <section className="bg-[#1B3B28] py-16 text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#F6DFA2]">
              <Package className="h-3.5 w-3.5" /> Bulk & B2B Sourcing
            </span>
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              Direct Bulk Orders from Village Studios
            </h2>
            <p className="text-base leading-relaxed text-[#DCE7DF]">
              Partner directly with rural craft clusters for authentic handmade inventory at honest quoted pricing with realistic production timelines.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {BULK_SEGMENTS.map((seg) => (
                <span
                  key={seg}
                  className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#F6DFA2]"
                >
                  {seg}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur lg:col-span-5">
            <p className="text-sm font-medium text-[#E9F2EC]">
              Minimum 10 pieces per request. Receive official artisan quotations with unit pricing, delivery charges, and valid-until dates.
            </p>
            <Link
              href="/bulk-orders"
              className="mt-5 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#C96A49] px-7 text-base font-bold text-white shadow-lg transition hover:bg-[#B25838]"
            >
              Request Bulk Quote <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. MULTILINGUAL AI ASSISTANCE (Warm Terracotta Tint Band) */}
      <section className="border-b border-[#E5DACA] bg-[#FDF2EC] py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B85A3A]/15 px-3.5 py-1 text-xs font-bold text-[#974327]">
              <Sparkles className="h-3.5 w-3.5" /> Kalaa AI · Voice & Text
            </span>
            <h2 className="font-display text-3xl font-bold text-[#2B1D14] sm:text-4xl">
              Your Marketplace Assistant, In Your Language
            </h2>
            <p className="max-w-2xl text-base leading-relaxed text-[#685547]">
              Customers and artisans can ask questions in Kannada, English, Hindi, or Marathi — find real handmade products, check order status, or get step-by-step guidance to list crafts using voice.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <button
              type="button"
              onClick={() => openKalaaAI()}
              className="inline-flex min-h-14 items-center gap-2 rounded-full bg-[#2B1D14] px-8 text-base font-bold text-[#F6DFA2] shadow-lg transition hover:bg-[#3E2A1E]"
            >
              <Mic className="h-5 w-5" />
              Open Kalaa AI
            </button>
          </div>
        </div>
      </section>

      {/* 7. HOW KALAASETU WORKS (Ivory) */}
      <section className="bg-[#FAF6F0] py-16">
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
          <h2 className="text-center font-display text-3xl font-bold text-[#2B1D14] sm:text-4xl">
            How Kalaasetu Works
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {[
              {
                num: "01",
                title: "Artisans showcase their handmade products",
                desc: "Easy Mode voice guidance turns a simple photo and spoken description into a clean bilingual listing.",
              },
              {
                num: "02",
                title: "Customers discover and order products",
                desc: "Browse genuine regional handicrafts, add to cart, place COD orders, or request wholesale bulk quotes.",
              },
              {
                num: "03",
                title: "Artisans connect directly with buyers",
                desc: "Transparent pricing, honest order tracking, and direct linkage ensure fair value reaches every village studio.",
              },
            ].map((step) => (
              <div
                key={step.num}
                className="rounded-3xl border border-[#E5DACA] bg-white p-7 shadow-sm space-y-3"
              >
                <span className="font-display text-3xl font-bold text-[#B85A3A]">{step.num}</span>
                <h3 className="text-lg font-bold text-[#2B1D14]">{step.title}</h3>
                <p className="text-sm leading-relaxed text-[#685547]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. TRUST & AUTHENTICITY (White) */}
      <section className="border-t border-[#E5DACA] bg-white py-14">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:grid-cols-3 sm:px-6">
          {[
            {
              icon: ShieldCheck,
              title: "Verified Artisan Workflows",
              desc: "Artisan profiles go through administrator verification before displaying verified status.",
            },
            {
              icon: Users,
              title: "Zero Fabricated Reviews",
              desc: "Only real customer reviews and actual database orders appear across Kalaasetu.",
            },
            {
              icon: CheckCircle2,
              title: "Honest Payment & Tracking",
              desc: "COD stays PENDING until physically collected, and tracking reflects real fulfilment logs.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-4 rounded-3xl bg-[#FAF6F0] p-6 border border-[#E5DACA]">
                <Icon className="h-7 w-7 shrink-0 text-[#2C5E3B]" aria-hidden="true" />
                <div className="space-y-1">
                  <h3 className="font-bold text-[#2B1D14]">{item.title}</h3>
                  <p className="text-sm text-[#685547]">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
