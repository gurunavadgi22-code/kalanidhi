"use client";

import { useApp } from "@/context/AppContext";
import type { PriceBreakdown } from "@/lib/types";

interface PriceBreakdownCardProps {
  priceMin: number;
  priceMax: number;
  breakdown: PriceBreakdown;
  artisanCostPrice?: number | null;
  artisanFinalPrice?: number | null;
  materialCost?: number | null;
  labourHours?: number | null;
  artisanHourlyWage?: number | null;
}

export function PriceBreakdownCard({
  priceMin,
  priceMax,
  breakdown,
  artisanCostPrice,
  artisanFinalPrice,
  materialCost,
  labourHours,
  artisanHourlyWage,
}: PriceBreakdownCardProps) {
  const { lang, copy } = useApp();
  const isKn = lang === "kn-IN";

  const matCost =
    materialCost !== null && materialCost !== undefined
      ? Number(materialCost)
      : breakdown.material_cost;
  const hrs =
    labourHours !== null && labourHours !== undefined
      ? Number(labourHours)
      : breakdown.labour_hours;
  const labCost =
    artisanHourlyWage !== null && artisanHourlyWage !== undefined && hrs > 0
      ? Math.round(hrs * Number(artisanHourlyWage))
      : breakdown.labour_cost;

  const computedCost =
    artisanCostPrice !== null && artisanCostPrice !== undefined
      ? Number(artisanCostPrice)
      : matCost + labCost;

  const finalPrice =
    artisanFinalPrice !== null && artisanFinalPrice !== undefined
      ? Number(artisanFinalPrice)
      : null;

  const margin = finalPrice !== null ? Math.max(0, Math.round(finalPrice - computedCost)) : null;

  const total = Math.max(1, matCost + labCost);
  const materialPct = Math.round((matCost / total) * 100);
  const labourPct = 100 - materialPct;

  return (
    <div className="rounded-3xl border border-[#E5DACA] bg-[#FBF8F3] p-5 shadow-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-bold text-[#2C5E3B]">{copy.product.breakdownTitle}</span>
        {finalPrice !== null ? (
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-2xl font-bold text-[#2B1D14]">
              ₹{finalPrice.toLocaleString("en-IN")}
            </span>
            <span className="text-xs font-semibold text-[#685547]">
              ({isKn ? "ಕಲಾವಿದರ ಅಂತಿಮ ಬೆಲೆ" : "Final artisan price"})
            </span>
          </div>
        ) : (
          <span className="text-2xl font-bold text-[#2B1D14]">
            ₹{priceMin.toLocaleString("en-IN")} – ₹{priceMax.toLocaleString("en-IN")}
          </span>
        )}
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
        <div className="min-w-0 rounded-2xl border border-[#E5DACA] bg-white p-3.5">
          <span className="flex items-center gap-2 text-xs font-semibold text-[#685547]">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#1F3A5F]" />
            {copy.product.material}
          </span>
          <p className="mt-1 text-lg font-bold text-[#2B1D14]">
            ₹{matCost.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-[#E5DACA] bg-white p-3.5">
          <span className="flex items-center gap-2 text-xs font-semibold text-[#685547]">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#B85A3A]" />
            {copy.product.labour} ({hrs} {copy.product.hours})
          </span>
          <p className="mt-1 text-lg font-bold text-[#2B1D14]">
            ₹{labCost.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-[#E5DACA] bg-white p-3.5">
          <span className="flex items-center gap-2 text-xs font-semibold text-[#685547]">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#2C5E3B]" />
            {finalPrice !== null
              ? isKn
                ? "ಕಲಾವಿದರ ವೆಚ್ಚ & ಲಾಭ"
                : "Artisan Cost & Margin"
              : copy.product.similarAvg}
          </span>
          {finalPrice !== null ? (
            <p className="mt-1 text-base font-bold text-[#2C5E3B]">
              ₹{computedCost.toLocaleString("en-IN")} + ₹{(margin ?? 0).toLocaleString("en-IN")}
            </p>
          ) : (
            <p className="mt-1 text-lg font-bold text-[#2C5E3B]">
              ₹{breakdown.similar_avg.toLocaleString("en-IN")}
            </p>
          )}
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[#685547]">
        {isKn ? breakdown.explanation_kn : breakdown.explanation_en}
      </p>
    </div>
  );
}
