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
  const imgSrc = product.images?.[0] || "/images/products/indigo-saree.jpg";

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

      <div className="flex min-w-0 flex-1 flex-col gap-2 p-4 sm:p-5">
        <h3 className="line-clamp-2 break-words text-lg font-bold leading-snug text-[#2B1D14]">
          {title}
        </h3>

        {product.artisan && (
          <div className="flex min-w-0 items-center justify-between gap-2">
            <p className="flex min-w-0 items-center gap-1.5 text-sm font-medium text-[#685547]">
              <MapPin className="h-4 w-4 shrink-0 text-[#B85A3A]" aria-hidden="true" />
              <span className="truncate">
                {product.artisan.name} · {product.artisan.place}
              </span>
            </p>
            {product.artisan.verification_status === "approved" && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#2C5E3B]/15 px-2 py-0.5 text-[11px] font-bold text-[#2C5E3B]">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                Verified
              </span>
            )}
          </div>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <span className="text-base font-extrabold text-[#1F3A5F] sm:text-lg">
            ₹{product.price_min.toLocaleString("en-IN")}–₹{product.price_max.toLocaleString("en-IN")}
          </span>
          <span className="shrink-0 rounded-full border border-[#E5DACA] bg-[#FAF6F0] px-3 py-1.5 text-xs font-bold text-[#B85A3A]">
            {copy.marketplace.viewDetails} →
          </span>
        </div>
      </div>
    </Link>
  );
}
