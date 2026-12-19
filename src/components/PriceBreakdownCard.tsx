"use client";

import { useApp } from "@/context/AppContext";
import type { PriceBreakdown } from "@/lib/types";

interface PriceBreakdownCardProps {
  priceMin: number;
  priceMax: number;
  breakdown: PriceBreakdown;
}

export function PriceBreakdownCard({ priceMin, priceMax, breakdown }: PriceBreakdownCardProps) {
  const { lang, copy } = useApp();
  const total = Math.max(1, breakdown.material_cost + breakdown.labour_cost);
  const materialPct = Math.round((breakdown.material_cost / total) * 100);
  const labourPct = 100 - materialPct;

  return (
    <div className="rounded-3xl border border-[#E5DACA] bg-[#FBF8F3] p-5 shadow-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-[#2C5E3B]">{copy.product.breakdownTitle}</span>
        <span className="text-2xl font-bold text-[#2B1D14]">
          ₹{priceMin.toLocaleString("en-IN")} – ₹{priceMax.toLocaleString("en-IN")}
        </span>
      </div>

      {/* Visual stacked bar */}
      <div className="mt-4 flex h-4 w-full overflow-hidden rounded-full bg-[#E5DACA]" aria-hidden="true">
        <div
          className="h-full bg-[#1F3A5F]"
          style={{ width: `${materialPct}%` }}
          title={copy.product.material}
        />
        <div
          className="h-full bg-[#B85A3A]"
          style={{ width: `${labourPct}%` }}
          title={copy.product.labour}
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-3 border border-[#E5DACA]">
          <span className="flex items-center gap-2 text-xs font-semibold text-[#685547]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#1F3A5F]" />
            {copy.product.material}
          </span>
          <p className="mt-1 text-lg font-bold text-[#2B1D14]">
            ₹{breakdown.material_cost.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="rounded-2xl bg-white p-3 border border-[#E5DACA]">
          <span className="flex items-center gap-2 text-xs font-semibold text-[#685547]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#B85A3A]" />
            {copy.product.labour} ({breakdown.labour_hours} {copy.product.hours})
          </span>
          <p className="mt-1 text-lg font-bold text-[#2B1D14]">
            ₹{breakdown.labour_cost.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="rounded-2xl bg-white p-3 border border-[#E5DACA]">
          <span className="flex items-center gap-2 text-xs font-semibold text-[#685547]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2C5E3B]" />
            {copy.product.similarAvg}
          </span>
          <p className="mt-1 text-lg font-bold text-[#2C5E3B]">
            ₹{breakdown.similar_avg.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[#685547]">
        {lang === "kn-IN" ? breakdown.explanation_kn : breakdown.explanation_en}
      </p>
    </div>
  );
}
