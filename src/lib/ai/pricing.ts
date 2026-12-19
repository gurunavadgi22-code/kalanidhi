import type { PriceBreakdown } from "@/lib/types";

interface CraftPricingProfile {
  hourlyRate: number;
  defaultMaterial: number;
  defaultHours: number;
  similarAvg: number;
}

const CRAFT_BASELINES: Record<string, CraftPricingProfile> = {
  "handloom-saree": { hourlyRate: 60, defaultMaterial: 950, defaultHours: 18, similarAvg: 2650 },
  terracotta: { hourlyRate: 50, defaultMaterial: 130, defaultHours: 5, similarAvg: 480 },
  "bamboo-craft": { hourlyRate: 48, defaultMaterial: 110, defaultHours: 6, similarAvg: 520 },
  embroidery: { hourlyRate: 65, defaultMaterial: 420, defaultHours: 12, similarAvg: 1550 },
};

/**
 * Extracts numeric hints (e.g. "900 rupees", "18 hours", "900 ರೂಪಾಯಿ", "18 ಗಂಟೆ") from spoken text
 * and produces a transparent, fair price breakdown (material + labour + similar average).
 */
export function calculateFairPrice(params: {
  category: string;
  transcript: string;
  materialHint?: number;
  hoursHint?: number;
}): { price_min: number; price_max: number; price_breakdown: PriceBreakdown } {
  const baseline = CRAFT_BASELINES[params.category] || CRAFT_BASELINES["handloom-saree"];
  const text = params.transcript.toLowerCase();

  const rupeeMatch = text.match(/(\d{2,5})\s*(?:rs|rupees|inr|ರೂ|ರೂಪಾಯಿ)/i);
  const hourMatch = text.match(/(\d{1,3})\s*(?:hr|hrs|hour|hours|ಗಂಟೆ)/i);

  const materialCost = params.materialHint || (rupeeMatch ? Number(rupeeMatch[1]) : baseline.defaultMaterial);
  const labourHours = params.hoursHint || (hourMatch ? Number(hourMatch[1]) : baseline.defaultHours);
  const labourCost = Math.round(labourHours * baseline.hourlyRate);

  const floor = Math.round((materialCost + labourCost) * 1.1);
  const blended = Math.round(floor * 0.6 + baseline.similarAvg * 0.4);

  const priceMin = Math.max(100, Math.round(Math.min(floor, blended) / 10) * 10);
  const priceMax = Math.max(priceMin + 150, Math.round((Math.max(floor, baseline.similarAvg) * 1.12) / 10) * 10);

  return {
    price_min: priceMin,
    price_max: priceMax,
    price_breakdown: {
      material_cost: materialCost,
      labour_hours: labourHours,
      labour_cost: labourCost,
      similar_avg: baseline.similarAvg,
      explanation_en: `Material ₹${materialCost} + ${labourHours} hrs craft labour (₹${labourCost}). Similar Belagavi crafts average ₹${baseline.similarAvg}.`,
      explanation_kn: `ಸಾಮಗ್ರಿ ₹${materialCost} + ${labourHours} ಗಂಟೆ ಶ್ರಮ (₹${labourCost}). ಇದೇ ರೀತಿಯ ಬೆಳಗಾವಿ ಕರಕುಶಲಗಳ ಸರಾಸರಿ ಬೆಲೆ ₹${baseline.similarAvg}.`,
    },
  };
}
