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
import { getPortalText } from "@/lib/i18n/portal-strings";
import { openKalaaAI } from "@/lib/utils/ai-events";
import type { Artisan, ProductWithArtisan } from "@/lib/types";

const FEATURED_CATEGORIES = [
  { id: "embroidery", img: "/images/products/kasuti-runner.jpg", href: "/marketplace?category=embroidery" },
  { id: "terracotta", img: "/images/products/terracotta-matka.jpg", href: "/marketplace?category=terracotta" },
  { id: "handloom-saree", img: "/images/products/indigo-saree.jpg", href: "/marketplace?category=handloom-saree" },
  { id: "wooden-craft", img: "/images/products/wooden-toys.jpg", href: "/marketplace?category=wooden-craft" },
  { id: "traditional-painting", img: "/images/products/terracotta-diyas.jpg", href: "/marketplace?category=terracotta" },
  { id: "handmade-jewellery", img: "/images/products/silk-bangles.jpg", href: "/marketplace?category=handmade-jewellery" },
  { id: "bamboo-craft", img: "/images/products/bamboo-basket.jpg", href: "/marketplace?category=bamboo-craft" },
  { id: "home-decor", img: "/images/products/bamboo-lamp.jpg", href: "/marketplace?category=home-decor" },
];

export default function HomePage() {
  const { lang, refreshCartCount } = useApp();
  const isKn = lang === "kn-IN";
  const portal = getPortalText(lang);
  const t = portal.home;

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
      flashMsg(t.toastLoginCart);
      return;
    }
    if (!res.ok) {
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      flashMsg(d.error || "Could not add item to cart.");
      return;
    }
    await refreshCartCount();
    flashMsg(t.toastAddedCart);
  };

  const handleWishlist = async (productId: string) => {
    const res = await fetch("/api/v2/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_id: productId }),
    });
    if (res.status === 401) {
      flashMsg(t.toastLoginWish);
      return;
    }
    const d = (await res.json()) as { wishlisted?: boolean };
    setWishIds((prev) => {
      const next = new Set(prev);
      if (d.wishlisted) next.add(productId);
      else next.delete(productId);
      return next;
    });
    flashMsg(d.wishlisted ? t.toastSavedWish : t.toastRemovedWish);
  };

  // Show all published products so displayed count always matches Explore All (N)
  const featuredProducts = products;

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
              {t.heroBadge}
            </span>

            <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
              {t.heroTitle}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-[#EFE5D8] sm:text-lg">
              {t.heroDesc}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/marketplace"
                className="inline-flex min-h-14 items-center gap-2 rounded-full bg-[#B85A3A] px-8 text-base font-bold text-white shadow-lg transition hover:bg-[#974327]"
              >
                <Store className="h-5 w-5" aria-hidden="true" />
                {t.exploreCta}
              </Link>
              <Link
                href="/artisan/register"
                className="inline-flex min-h-14 items-center gap-2 rounded-full border-2 border-[#F6DFA2] bg-white/10 px-8 text-base font-bold text-white backdrop-blur transition hover:bg-[#F6DFA2] hover:text-[#211610]"
              >
                <Mic className="h-5 w-5" aria-hidden="true" />
                {t.becomeArtisanCta}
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
                {t.catEyebrow}
              </span>
              <h2 className="font-display text-3xl font-bold text-[#2B1D14] sm:text-4xl">
                {t.catTitle}
              </h2>
            </div>
            <Link href="/marketplace" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1F3A5F] hover:underline">
              {t.browseAllCrafts} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {FEATURED_CATEGORIES.map((cat) => {
              const catLabel = portal.categories[cat.id] || cat.id;
              return (
                <Link
                  key={cat.id}
                  href={cat.href}
                  className="group overflow-hidden rounded-3xl border border-[#E5DACA] bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-[#B85A3A] hover:shadow-md"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#F1E9DD]">
                    <img
                      src={cat.img}
                      alt={catLabel}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 p-4">
                    <span className="text-sm font-bold text-[#2B1D14] sm:text-base">{catLabel}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#B85A3A]" aria-hidden="true" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS (Crisp White Band — real Supabase listings + actions) */}
      <section className="border-y border-[#E5DACA] bg-white py-16">
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-widest text-[#2C5E3B]">
                {t.prodEyebrow}
              </span>
              <h2 className="font-display text-3xl font-bold text-[#2B1D14] sm:text-4xl">
                {t.prodTitle}
              </h2>
              <p className="text-sm text-[#685547]">
                {t.prodSubtitle}
              </p>
            </div>
            <Link href="/marketplace" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#B85A3A] hover:underline">
              {t.exploreAll} ({featuredProducts.length}) <ArrowRight className="h-4 w-4" />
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
                        {product.status === "published" ? t.available : product.status}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col gap-2 p-4">
                      <Link href={`/product/${product.id}`} className="line-clamp-2 text-base font-bold text-[#2B1D14] hover:text-[#B85A3A]">
                        {title}
                      </Link>
                      <p className="truncate text-xs font-medium text-[#685547]">
                        {t.byLabel} {product.artisan?.name || "Belagavi Artisan"} · {product.artisan?.place || "Belagavi"}
                      </p>
                      <p className="text-lg font-extrabold text-[#1F3A5F]">
                        ₹{price.toLocaleString("en-IN")}
                      </p>

                      <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
                        <Link
                          href={`/product/${product.id}`}
                          className="inline-flex min-h-10 items-center justify-center rounded-full border border-[#D8CBB8] bg-white px-2 text-xs font-bold text-[#2B1D14] hover:border-[#B85A3A]"
                        >
                          {t.viewProduct}
                        </Link>
                        <button
                          type="button"
                          onClick={() => void handleAddToCart(product.id)}
                          className="inline-flex min-h-10 items-center justify-center gap-1 rounded-full bg-[#B85A3A] px-2 text-xs font-bold text-white hover:bg-[#974327]"
                        >
                          <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                          {t.addToCart}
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
                {t.artisanEyebrow}
              </span>
              <h2 className="font-display text-3xl font-bold text-[#2B1D14] sm:text-4xl">
                {t.artisanTitle}
              </h2>
            </div>
            <Link href="/artisans" className="text-sm font-bold text-[#1F3A5F] hover:underline">
              {t.exploreAllArtisans} →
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
                    <Award className="h-4 w-4" /> {art.experience} {t.yrsExp}
                  </span>
                  <span className="text-[#1F3A5F]">{t.viewStudio} →</span>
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
              <Package className="h-3.5 w-3.5" /> {t.bulkBadge}
            </span>
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              {t.bulkTitle}
            </h2>
            <p className="text-base leading-relaxed text-[#DCE7DF]">
              {t.bulkDesc}
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {t.bulkSegments.map((seg) => (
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
              {t.bulkBoxText}
            </p>
            <Link
              href="/bulk-orders"
              className="mt-5 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#C96A49] px-7 text-base font-bold text-white shadow-lg transition hover:bg-[#B25838]"
            >
              {t.bulkCta} <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. MULTILINGUAL AI ASSISTANCE (Warm Terracotta Tint Band) */}
      <section className="border-b border-[#E5DACA] bg-[#FDF2EC] py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B85A3A]/15 px-3.5 py-1 text-xs font-bold text-[#974327]">
              <Sparkles className="h-3.5 w-3.5" /> {t.aiBadge}
            </span>
            <h2 className="font-display text-3xl font-bold text-[#2B1D14] sm:text-4xl">
              {t.aiTitle}
            </h2>
            <p className="max-w-2xl text-base leading-relaxed text-[#685547]">
              {t.aiDesc}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <button
              type="button"
              onClick={() => openKalaaAI()}
              className="inline-flex min-h-14 items-center gap-2 rounded-full bg-[#2B1D14] px-8 text-base font-bold text-[#F6DFA2] shadow-lg transition hover:bg-[#3E2A1E]"
            >
              <Mic className="h-5 w-5" />
              {t.aiCta}
            </button>
          </div>
        </div>
      </section>

      {/* 7. HOW KALAASETU WORKS (Ivory) */}
      <section className="bg-[#FAF6F0] py-16">
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
          <h2 className="text-center font-display text-3xl font-bold text-[#2B1D14] sm:text-4xl">
            {t.howTitle}
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {t.howSteps.map((step) => (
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
            { icon: ShieldCheck, ...t.trustItems[0] },
            { icon: Users, ...t.trustItems[1] },
            { icon: CheckCircle2, ...t.trustItems[2] },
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
