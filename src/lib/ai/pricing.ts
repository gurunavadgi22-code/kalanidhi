import type { PriceBreakdown } from "@/lib/types";

export const CRAFT_CATEGORIES = [
  "handloom-saree",
  "terracotta",
  "bamboo-craft",
  "embroidery",
  "wooden-craft",
  "traditional-painting",
  "handmade-jewellery",
  "home-decor",
] as const;

export type CraftCategoryId = (typeof CRAFT_CATEGORIES)[number];

interface CraftPricingProfile {
  hourlyRate: number;
  defaultMaterial: number;
  defaultHours: number;
  defaultPackaging: number;
  defaultTransport: number;
  similarAvg: number;
}

const CRAFT_BASELINES: Record<string, CraftPricingProfile> = {
  "handloom-saree": {
    hourlyRate: 65,
    defaultMaterial: 950,
    defaultHours: 18,
    defaultPackaging: 80,
    defaultTransport: 70,
    similarAvg: 2650,
  },
  terracotta: {
    hourlyRate: 50,
    defaultMaterial: 130,
    defaultHours: 5,
    defaultPackaging: 60,
    defaultTransport: 50,
    similarAvg: 520,
  },
  "bamboo-craft": {
    hourlyRate: 48,
    defaultMaterial: 110,
    defaultHours: 6,
    defaultPackaging: 50,
    defaultTransport: 50,
    similarAvg: 560,
  },
  embroidery: {
    hourlyRate: 65,
    defaultMaterial: 420,
    defaultHours: 10,
    defaultPackaging: 45,
    defaultTransport: 45,
    similarAvg: 1250,
  },
  "wooden-craft": {
    hourlyRate: 60,
    defaultMaterial: 260,
    defaultHours: 7,
    defaultPackaging: 70,
    defaultTransport: 60,
    similarAvg: 890,
  },
  "traditional-painting": {
    hourlyRate: 75,
    defaultMaterial: 310,
    defaultHours: 8,
    defaultPackaging: 90,
    defaultTransport: 70,
    similarAvg: 1150,
  },
  "handmade-jewellery": {
    hourlyRate: 55,
    defaultMaterial: 90,
    defaultHours: 3,
    defaultPackaging: 30,
    defaultTransport: 30,
    similarAvg: 320,
  },
  "home-decor": {
    hourlyRate: 58,
    defaultMaterial: 210,
    defaultHours: 6,
    defaultPackaging: 65,
    defaultTransport: 55,
    similarAvg: 740,
  },
};

export function getCraftBaseline(category: string): CraftPricingProfile {
  return CRAFT_BASELINES[category] || CRAFT_BASELINES["handloom-saree"];
}

export function roundToNearest10(n: number): number {
  return Math.max(10, Math.round(n / 10) * 10);
}

/**
 * Extracts numeric hints (e.g. "900 rupees", "18 hours", "900 ರೂಪಾಯಿ", "18 ಗಂಟೆ") from spoken text
 * and produces a transparent, fair price breakdown (material + labour + packaging + transport + margin).
 */
export function calculateFairPrice(params: {
  category: string;
  transcript: string;
  materialHint?: number;
  hoursHint?: number;
  hourlyRateHint?: number;
  packagingHint?: number;
  transportHint?: number;
  marginPercent?: number;
}): { price_min: number; price_max: number; cost_price: number; price_breakdown: PriceBreakdown } {
  const baseline = getCraftBaseline(params.category);
  const text = (params.transcript || "").toLowerCase();

  const rupeeMatch = text.match(/(\d{2,6})\s*(?:rs\.?|rupees|inr|ರೂ|ರೂಪಾಯಿ|रुपये|रुपए)/i);
  const hourMatch = text.match(/(\d{1,3})\s*(?:hr|hrs|hour|hours|ಗಂಟೆ|घंटे|तास)/i);

  const materialCost =
    params.materialHint !== undefined && params.materialHint >= 0
      ? Math.round(params.materialHint)
      : rupeeMatch
        ? Number(rupeeMatch[1])
        : baseline.defaultMaterial;

  const labourHours =
    params.hoursHint !== undefined && params.hoursHint >= 0
      ? Number(params.hoursHint)
      : hourMatch
        ? Number(hourMatch[1])
        : baseline.defaultHours;

  const hourlyRate =
    params.hourlyRateHint !== undefined && params.hourlyRateHint >= 0
      ? Math.round(params.hourlyRateHint)
      : baseline.hourlyRate;

  const packagingCost =
    params.packagingHint !== undefined && params.packagingHint >= 0
      ? Math.round(params.packagingHint)
      : baseline.defaultPackaging;

  const transportCost =
    params.transportHint !== undefined && params.transportHint >= 0
      ? Math.round(params.transportHint)
      : baseline.defaultTransport;

  const labourCost = Math.round(labourHours * hourlyRate);
  const costPrice = Math.max(10, materialCost + labourCost + packagingCost + transportCost);

  const targetMargin =
    params.marginPercent !== undefined && params.marginPercent >= 0
      ? Math.min(200, params.marginPercent)
      : 30;

  const lowMult = 1 + Math.max(0.15, (targetMargin - 10) / 100);
  const highMult = 1 + Math.max(0.35, (targetMargin + 15) / 100);

  const priceMin = roundToNearest10(costPrice * lowMult);
  const priceMax = Math.max(priceMin + 20, roundToNearest10(costPrice * highMult));
  const similarAvg = roundToNearest10(Math.max(baseline.similarAvg, (priceMin + priceMax) / 2));

  return {
    cost_price: costPrice,
    price_min: priceMin,
    price_max: priceMax,
    price_breakdown: {
      material_cost: materialCost,
      labour_hours: labourHours,
      labour_cost: labourCost,
      similar_avg: similarAvg,
      margin_note: `Includes packaging (₹${packagingCost}) & transport (₹${transportCost}) + ~${targetMargin}% target margin`,
      explanation_en: `Material ₹${materialCost} + ${labourHours} hrs × ₹${hourlyRate} labour (₹${labourCost}) + packaging/transport (₹${packagingCost + transportCost}) = cost ₹${costPrice}. Suggested fair range ₹${priceMin}–₹${priceMax}.`,
      explanation_kn: `ಸಾಮಗ್ರಿ ₹${materialCost} + ${labourHours} ಗಂಟೆ ಶ್ರಮ (₹${labourCost}) + ಪ್ಯಾಕಿಂಗ್/ಸಾಗಾಟ (₹${packagingCost + transportCost}) = ವೆಚ್ಚ ₹${costPrice}. ಸಲಹೆ ಬೆಲೆ ₹${priceMin}–₹${priceMax}.`,
    },
  };
}
