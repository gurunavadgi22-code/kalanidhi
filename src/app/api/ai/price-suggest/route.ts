import { NextResponse } from "next/server";
import { resolveActor } from "@/lib/authz";
import { getServerEnv } from "@/lib/env";
import { checkGroqBudget } from "@/lib/ai/rate-limit";
import { roundToNearest10 } from "@/lib/ai/pricing";

export const maxDuration = 60;

/**
 * Computes artisan cost price (material + labour + packaging + transport)
 * and suggests a fair price band.
 * SECURITY: Artisan or admin role only (returns 403 for customers / logged-out users).
 * Primary: Groq (if configured & within free-tier budget) or Gemini (if configured).
 * Fallback: transparent smart formula using editable margin %.
 */
export async function POST(req: Request) {
  try {
    const actor = await resolveActor();
    if (!actor.isAdminRole && actor.session?.role !== "artisan") {
      return NextResponse.json(
        { error: "Forbidden: artisan login required to use AI cost prediction." },
        { status: 403 }
      );
    }

    const body = (await req.json().catch(() => ({}))) as {
      material_cost?: number;
      labour_hours?: number;
      wage?: number;
      packaging_cost?: number;
      transport_cost?: number;
      margin_percent?: number;
      category?: string;
      title?: string;
    };

    const materialCost = Math.max(0, Number(body.material_cost) || 0);
    const labourHours = Math.max(0, Number(body.labour_hours) || 0);
    const wage = Math.max(0, Number(body.wage) || 0);
    const packagingCost = Math.max(0, Number(body.packaging_cost) || 0);
    const transportCost = Math.max(0, Number(body.transport_cost) || 0);
    const marginPercent = Math.min(200, Math.max(0, Number(body.margin_percent ?? 30) || 0));
    const category = (body.category || "handloom-saree").trim();
    const title = (body.title || category).trim();

    const labourCost = Math.round(labourHours * wage);
    const costPrice = Math.round(materialCost + labourCost + packagingCost + transportCost);
    if (costPrice <= 0) {
      return NextResponse.json(
        { error: "Please enter material cost, labour hours/wage, or packaging/transport cost." },
        { status: 400 }
      );
    }

    const lowMult = 1 + Math.max(0.15, (marginPercent - 10) / 100);
    const highMult = 1 + Math.max(0.35, (marginPercent + 20) / 100);
    const fallbackMin = roundToNearest10(costPrice * lowMult);
    const fallbackMax = Math.max(fallbackMin + 20, roundToNearest10(costPrice * highMult));
    const suggestedMid = roundToNearest10((fallbackMin + fallbackMax) / 2);

    const extrasText =
      packagingCost + transportCost > 0
        ? ` + packaging ₹${packagingCost} + transport ₹${transportCost}`
        : "";
    const fallbackExplanationEn = `Your total cost is ₹${costPrice} (material ₹${materialCost} + ${labourHours} hrs × ₹${wage}/hr${extrasText}). With a fair ~${marginPercent}% artisan margin, suggested range is ₹${fallbackMin}–₹${fallbackMax}. All values are editable.`;
    const fallbackExplanationKn = `ನಿಮ್ಮ ಒಟ್ಟು ವೆಚ್ಚ ₹${costPrice} (ಸಾಮಗ್ರಿ ₹${materialCost} + ${labourHours} ಗಂಟೆ × ₹${wage}${packagingCost + transportCost > 0 ? ` + ಪ್ಯಾಕಿಂಗ್/ಸಾಗಾಟ ₹${packagingCost + transportCost}` : ""}). ಸುಮಾರು ${marginPercent}% ಲಾಭದೊಂದಿಗೆ ಸಲಹೆ ಬೆಲೆ ₹${fallbackMin}–₹${fallbackMax}.`;

    const { groqApiKey, groqModel, geminiApiKey, geminiModel } = getServerEnv();
    let providerNote: string | undefined;

    if (groqApiKey && checkGroqBudget().allowed) {
      try {
        const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${groqApiKey}`,
          },
          body: JSON.stringify({
            model: groqModel,
            temperature: 0.2,
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content:
                  "You help Indian artisans price handmade goods fairly. Reply ONLY with JSON keys: min (integer INR >= cost*1.12), max (integer INR > min), explanation_en (1-2 short sentences), explanation_kn (1-2 short sentences in Kannada).",
              },
              {
                role: "user",
                content: `Product: ${title}. Category: ${category}. Material cost: ₹${materialCost}. Labour: ${labourHours} hours at ₹${wage}/hour (₹${labourCost}). Packaging: ₹${packagingCost}. Transport: ₹${transportCost}. Total cost: ₹${costPrice}. Target margin: ${marginPercent}%.`,
              },
            ],
          }),
        });

        if (res.ok) {
          const data = (await res.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const parsed = JSON.parse(data.choices?.[0]?.message?.content || "{}") as {
            min?: number;
            max?: number;
            explanation_en?: string;
            explanation_kn?: string;
          };
          const min = Math.max(costPrice, roundToNearest10(Number(parsed.min) || fallbackMin));
          const max = Math.max(min + 20, roundToNearest10(Number(parsed.max) || fallbackMax));
          return NextResponse.json({
            cost_price: costPrice,
            material_cost: materialCost,
            labour_hours: labourHours,
            wage,
            labour_cost: labourCost,
            packaging_cost: packagingCost,
            transport_cost: transportCost,
            margin_percent: marginPercent,
            min,
            max,
            suggested_price: roundToNearest10((min + max) / 2),
            explanation_en: parsed.explanation_en || fallbackExplanationEn,
            explanation_kn: parsed.explanation_kn || fallbackExplanationKn,
            provider: "groq",
          });
        }
        providerNote = `Groq returned HTTP ${res.status}; used smart pricing formula.`;
      } catch {
        providerNote = "Groq unreachable; used smart pricing formula.";
      }
    }

    if (geminiApiKey) {
      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${encodeURIComponent(geminiApiKey)}`;
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `Suggest a fair INR price range for an Indian handmade craft (${title}, category ${category}). Material: ₹${materialCost}, Labour: ${labourHours} hrs × ₹${wage}/hr, Packaging: ₹${packagingCost}, Transport: ₹${transportCost}, Total Cost: ₹${costPrice}, Target Margin: ${marginPercent}%. Return ONLY JSON: {"min": number, "max": number, "explanation_en": string, "explanation_kn": string}.`,
                  },
                ],
              },
            ],
            generationConfig: { temperature: 0.2, responseMimeType: "application/json" },
          }),
        });

        if (res.ok) {
          const data = (await res.json()) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          };
          const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
          const parsed = JSON.parse(raw) as {
            min?: number;
            max?: number;
            explanation_en?: string;
            explanation_kn?: string;
          };
          const min = Math.max(costPrice, roundToNearest10(Number(parsed.min) || fallbackMin));
          const max = Math.max(min + 20, roundToNearest10(Number(parsed.max) || fallbackMax));
          return NextResponse.json({
            cost_price: costPrice,
            material_cost: materialCost,
            labour_hours: labourHours,
            wage,
            labour_cost: labourCost,
            packaging_cost: packagingCost,
            transport_cost: transportCost,
            margin_percent: marginPercent,
            min,
            max,
            suggested_price: roundToNearest10((min + max) / 2),
            explanation_en: parsed.explanation_en || fallbackExplanationEn,
            explanation_kn: parsed.explanation_kn || fallbackExplanationKn,
            provider: "gemini",
          });
        }
        providerNote = `Gemini returned HTTP ${res.status}; used smart pricing formula.`;
      } catch {
        providerNote = "Gemini unreachable; used smart pricing formula.";
      }
    }

    return NextResponse.json({
      cost_price: costPrice,
      material_cost: materialCost,
      labour_hours: labourHours,
      wage,
      labour_cost: labourCost,
      packaging_cost: packagingCost,
      transport_cost: transportCost,
      margin_percent: marginPercent,
      min: fallbackMin,
      max: fallbackMax,
      suggested_price: suggestedMid,
      explanation_en: fallbackExplanationEn,
      explanation_kn: fallbackExplanationKn,
      provider: "smart-formula",
      note:
        providerNote ||
        "Calculated with Kalaasetu's transparent fair-pricing formula. You can edit every cost and final price below.",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not suggest price." },
      { status: 500 }
    );
  }
}
