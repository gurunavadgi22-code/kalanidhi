"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { CraftCard } from "@/components/CraftCard";
import { AudioRecorderButton } from "@/components/AudioRecorderButton";
import { getCategoryLabel } from "@/lib/i18n/portal-strings";
import type { Category, ProductWithArtisan } from "@/lib/types";

function MarketplaceContent() {
  const searchParams = useSearchParams();
  const { lang, copy } = useApp();

  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<ProductWithArtisan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setQuery(searchParams.get("q") || "");
    const paramCat = searchParams.get("category");
    if (paramCat) setCategory(paramCat);
  }, [searchParams]);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category && category !== "all") params.set("category", category);
    if (query.trim()) params.set("q", query.trim());

    fetch(`/api/products?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []))
      .finally(() => setLoading(false));
  }, [category, query]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-[#2B1D14] sm:text-4xl">
          {copy.marketplace.title}
        </h1>
        <p className="text-base leading-relaxed text-[#685547]">{copy.marketplace.subtitle}</p>
      </header>

      {/* Search + voice search */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#685547]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.marketplace.searchPlaceholder}
            aria-label={copy.marketplace.searchPlaceholder}
            className="min-h-14 w-full rounded-full border-2 border-[#E5DACA] bg-white pl-12 pr-4 text-base text-[#2B1D14] shadow-sm"
          />
        </div>
        <AudioRecorderButton
          labelIdle={copy.marketplace.voiceSearch}
          onInterimTranscript={(text) => setQuery(text)}
          onTranscript={(res) => {
            if (res.text) setQuery(res.text);
          }}
        />
      </div>

      {/* Category chips */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={`min-h-12 rounded-full px-5 py-2 text-sm font-bold transition sm:text-base ${
            category === "all"
              ? "bg-[#2B1D14] text-[#FAF6F0]"
              : "border border-[#E5DACA] bg-white text-[#2B1D14] hover:border-[#B85A3A]"
          }`}
        >
          {copy.marketplace.allCategories}
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`min-h-12 rounded-full px-5 py-2 text-sm font-bold transition sm:text-base ${
              category === cat.id
                ? "bg-[#B85A3A] text-white"
                : "border border-[#E5DACA] bg-white text-[#2B1D14] hover:border-[#B85A3A]"
            }`}
          >
            {getCategoryLabel(cat, lang)}
          </button>
        ))}
      </div>

      {/* Photo-led grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="aspect-[4/5] animate-pulse rounded-3xl bg-[#EAE0D2]"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-10 text-center text-[#685547]">
          {copy.marketplace.noResults}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <CraftCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function MarketplacePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-[#685547]">Loading...</div>}>
      <MarketplaceContent />
    </Suspense>
  );
}
