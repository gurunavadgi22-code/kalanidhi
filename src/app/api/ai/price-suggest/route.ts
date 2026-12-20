import { NextResponse } from "next/server";
import { getServerEnv } from "@/lib/env";
import { checkGroqBudget } from "@/lib/ai/rate-limit";

export const maxDuration = 60;

function roundToNearest10(n: number): number {
  return Math.max(10, Math.round(n / 10) * 10);
}

/**
 * Computes artisan cost price and suggests a fair price band.
 * Primary: Groq (if configured & within free-tier budget) or Gemini (if configured).
 * Fallback: deterministic formula (min = cost * 1.25, max = cost * 1.60 rounded to nearest 10).
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      material_cost?: number;
      labour_hours?: number;
      wage?: number;
      category?: string;
    };

    const materialCost = Math.max(0, Number(body.material_cost) || 0);
    const labourHours = Math.max(0, Number(body.labour_hours) || 0);
    const wage = Math.max(0, Number(body.wage) || 0);
    const category = (body.category || "handloom-saree").trim();

    const costPrice = Math.round(materialCost + labourHours * wage);
    if (costPrice <= 0) {
      return NextResponse.json(
        { error: "Please enter material cost or labour hours and hourly wage." },
        { status: 400 }
      );
    }

    const fallbackMin = roundToNearest10(costPrice * 1.25);
    const fallbackMax = Math.max(fallbackMin + 10, roundToNearest10(costPrice * 1.6));
    const fallbackExplanationEn = `Your cost is ₹${costPrice} (material ₹${materialCost} + ${labourHours} hrs × ₹${wage}/hr). A fair 25–60% artisan margin suggests ₹${fallbackMin}–₹${fallbackMax}.`;
    const fallbackExplanationKn = `ನಿಮ್ಮ ವೆಚ್ಚ ₹${costPrice} (ಸಾಮಗ್ರಿ ₹${materialCost} + ${labourHours} ಗಂಟೆ × ₹${wage}). ನ್ಯಾಯಯುತ 25–60% ಲಾಭದೊಂದಿಗೆ ಸಲಹೆ ಬೆಲೆ ₹${fallbackMin}–₹${fallbackMax}.`;

    const { groqApiKey, groqModel, geminiApiKey, geminiModel } = getServerEnv();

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
                  "You help Indian artisans price handmade goods fairly. Reply ONLY with JSON keys: min (integer INR >= cost*1.15), max (integer INR > min), explanation_en (1-2 short sentences), explanation_kn (1-2 short sentences in Kannada).",
              },
              {
                role: "user",
                content: `Category: ${category}. Material cost: ₹${materialCost}. Labour: ${labourHours} hours at ₹${wage}/hour. Total cost price: ₹${costPrice}.`,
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
          const max = Math.max(min + 10, roundToNearest10(Number(parsed.max) || fallbackMax));
          return NextResponse.json({
            cost_price: costPrice,
            min,
            max,
            explanation_en: parsed.explanation_en || fallbackExplanationEn,
            explanation_kn: parsed.explanation_kn || fallbackExplanationKn,
            provider: "groq",
          });
        }
      } catch {
        // Fall through to Gemini / deterministic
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
                    text: `Suggest a fair INR price range for a Belagavi handmade craft (${category}). Material: ₹${materialCost}, Labour: ${labourHours} hrs × ₹${wage}/hr, Cost price: ₹${costPrice}. Return ONLY JSON: {"min": number, "max": number, "explanation_en": string, "explanation_kn": string}. Ensure min >= cost*1.2.`,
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
          const max = Math.max(min + 10, roundToNearest10(Number(parsed.max) || fallbackMax));
          return NextResponse.json({
            cost_price: costPrice,
            min,
            max,
            explanation_en: parsed.explanation_en || fallbackExplanationEn,
            explanation_kn: parsed.explanation_kn || fallbackExplanationKn,
            provider: "gemini",
          });
        }
      } catch {
        // Fall through to deterministic formula
      }
    }

    return NextResponse.json({
      cost_price: costPrice,
      min: fallbackMin,
      max: fallbackMax,
      explanation_en: fallbackExplanationEn,
      explanation_kn: fallbackExplanationKn,
      provider: "fallback",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not suggest price." },
      { status: 500 }
    );
  }
}
