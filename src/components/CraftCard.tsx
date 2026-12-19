"use client";

import Link from "next/link";
import { MapPin, ShieldCheck } from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { ProductWithArtisan } from "@/lib/types";

interface CraftCardProps {
  product: ProductWithArtisan;
}

export function CraftCard({ product }: CraftCardProps) {
  const { lang, copy } = useApp();
  const title = lang === "kn-IN" ? product.title_kn : product.title_en;
  const imgSrc = product.images?.[0] || "/images/crafts/indigo-saree.svg";

  return (
    <Link
      href={`/product/${product.id}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-[#E5DACA] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F1E9DD]">
        <img
          src={imgSrc}
          alt={title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#2C5E3B]/95 px-3 py-1 text-xs font-bold text-white shadow">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {copy.marketplace.fairPriceTag}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
        <h3 className="line-clamp-2 text-lg font-bold leading-snug text-[#2B1D14]">
          {title}
        </h3>

        {product.artisan && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-[#685547]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B85A3A]" aria-hidden="true" />
            <span className="truncate">
              {product.artisan.name} · {product.artisan.place}
            </span>
          </p>
        )}

        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-lg font-extrabold text-[#1F3A5F]">
            ₹{product.price_min.toLocaleString("en-IN")}–₹{product.price_max.toLocaleString("en-IN")}
          </span>
          <span className="rounded-full bg-[#FAF6F0] px-3 py-1.5 text-xs font-bold text-[#B85A3A] border border-[#E5DACA]">
            {copy.marketplace.viewDetails} →
          </span>
        </div>
      </div>
    </Link>
  );
}
