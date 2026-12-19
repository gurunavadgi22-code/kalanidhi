import { getServerEnv } from "@/lib/env";
import type { CatalogGenerationResult } from "@/lib/types";
import { calculateFairPrice } from "@/lib/ai/pricing";
import { checkGroqBudget } from "@/lib/ai/rate-limit";

const ALLOWED_CATEGORIES = ["handloom-saree", "terracotta", "bamboo-craft", "embroidery"];

/**
 * Generates bilingual (Kannada + English) product catalog copy and fair price breakdown.
 * Primary: Groq Free Tier (guarded conservatively at 10 RPM / 100 RPD).
 * Fallback: deterministic Belagavi craft generator using spoken transcript + vision hints.
 */
export async function generateCatalogEntry(params: {
  transcript: string;
  craftHint?: string;
  categoryHint?: string;
}): Promise<CatalogGenerationResult> {
  const pricing = calculateFairPrice({
    category: ALLOWED_CATEGORIES.includes(params.categoryHint || "")
      ? (params.categoryHint as string)
      : inferCategoryFromText(params.transcript),
    transcript: params.transcript,
  });

  const inferredCategory = ALLOWED_CATEGORIES.includes(params.categoryHint || "")
    ? (params.categoryHint as string)
    : inferCategoryFromText(params.transcript);

  const { groqApiKey, groqModel } = getServerEnv();
  let rateLimitNote: string | undefined;

  if (groqApiKey) {
    const budget = checkGroqBudget();
    if (!budget.allowed) {
      rateLimitNote = budget.reason;
    } else {
      try {
        const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${groqApiKey}`,
          },
          body: JSON.stringify({
            model: groqModel,
            temperature: 0.3,
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content: `You help Belagavi artisans turn a short spoken description into a warm, authentic bilingual product listing.
Return ONLY valid JSON with keys:
- title_en (short, clear English title)
- title_kn (natural Kannada title)
- description_en (2 crisp sentences highlighting craft heritage)
- description_kn (2 crisp sentences in natural Kannada)
- category (one of: handloom-saree, terracotta, bamboo-craft, embroidery)
- tags (array of 3-5 lowercase tags)`,
              },
              {
                role: "user",
                content: `Spoken note: "${params.transcript}"
Detected craft: "${params.craftHint || "Belagavi artisan craft"}"
Suggested category: "${inferredCategory}"`,
              },
            ],
          }),
        });

        if (res.ok) {
          const data = (await res.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const content = data.choices?.[0]?.message?.content || "{}";
          const parsed = JSON.parse(content) as Partial<CatalogGenerationResult>;
          const safeCategory = ALLOWED_CATEGORIES.includes(parsed.category || "")
            ? (parsed.category as string)
            : inferredCategory;

          return {
            title_en: parsed.title_en || buildFallbackTitleEn(inferredCategory, params.transcript),
            title_kn: parsed.title_kn || buildFallbackTitleKn(inferredCategory),
            description_en:
              parsed.description_en ||
              `Handcrafted in Belagavi using traditional techniques. ${params.transcript}`.trim(),
            description_kn:
              parsed.description_kn ||
              "ಬೆಳಗಾವಿಯ ಸಾಂಪ್ರದಾಯಿಕ ಕಲಾವಿದರ ಕೈಯಿಂದ ಪ್ರೀತಿಯಿಂದ ತಯಾರಿಸಿದ ಅಸಲಿ ಕರಕುಶಲ ಉತ್ಪನ್ನ.",
            category: safeCategory,
            tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 5) : [safeCategory, "belagavi", "handmade"],
            price_min: pricing.price_min,
            price_max: pricing.price_max,
            price_breakdown: pricing.price_breakdown,
            provider: "groq",
          };
        }

        if (res.status === 429) {
          rateLimitNote = "Groq rate limit hit (429); switched to deterministic fair-pricing generator.";
        }
      } catch {
        rateLimitNote = "Groq unreachable; switched to local catalog generator.";
      }
    }
  }

  return {
    title_en: buildFallbackTitleEn(inferredCategory, params.transcript),
    title_kn: buildFallbackTitleKn(inferredCategory),
    description_en: params.transcript.trim()
      ? `Handcrafted in Belagavi with heritage techniques. Artisan note: "${params.transcript.trim()}"`
      : "Handcrafted in Belagavi directly by local artisans using traditional materials and skills.",
    description_kn:
      "ಬೆಳಗಾವಿಯ ಸಾಂಪ್ರದಾಯಿಕ ಕಲಾವಿದರ ಕೈಯಿಂದ ನೈಸರ್ಗಿಕ ವಸ್ತುಗಳಿಂದ ತಯಾರಿಸಿದ ಅಸಲಿ ಕರಕುಶಲ ಉತ್ಪನ್ನ.",
    category: inferredCategory,
    tags: [inferredCategory, "belagavi", "voice-listed", "fair-price"],
    price_min: pricing.price_min,
    price_max: pricing.price_max,
    price_breakdown: pricing.price_breakdown,
    provider: "fallback",
    rate_limit_note: rateLimitNote,
  };
}

function inferCategoryFromText(text: string): string {
  const t = text.toLowerCase();
  if (t.includes("ಮಡಿಕೆ") || t.includes("ದೀಪ") || t.includes("pot") || t.includes("matka") || t.includes("diya") || t.includes("clay") || t.includes("terracotta")) {
    return "terracotta";
  }
  if (t.includes("ಬಿದಿರು") || t.includes("ಬುಟ್ಟಿ") || t.includes("bamboo") || t.includes("basket") || t.includes("soopa")) {
    return "bamboo-craft";
  }
  if (t.includes("ಕಸೂತಿ") || t.includes("embroid") || t.includes("kasuti")) {
    return "embroidery";
  }
  return "handloom-saree";
}

function buildFallbackTitleEn(category: string, transcript: string): string {
  const lower = transcript.toLowerCase();
  if (category === "terracotta") {
    return lower.includes("diya") || lower.includes("ದೀಪ")
      ? "Hand-Carved Belagavi Terracotta Diyas"
      : "Khanapur Hand-Thrown Terracotta Matka";
  }
  if (category === "bamboo-craft") return "Handwoven Belagavi Bamboo Basket";
  if (category === "embroidery") return "Traditional Kasuti Hand-Embroidered Piece";
  if (lower.includes("maroon") || lower.includes("red") || lower.includes("ಕೆಂಪು")) {
    return "Maroon Shahapur Handloom Saree";
  }
  if (lower.includes("green") || lower.includes("ಹಸಿರು")) {
    return "Green Ilkal-Style Kondi Saree";
  }
  return "Indigo Shahapur Handloom Saree";
}

function buildFallbackTitleKn(category: string): string {
  if (category === "terracotta") return "ಬೆಳಗಾವಿ ಕೈಯಿಂದ ತಯಾರಿಸಿದ ಮಣ್ಣಿನ ಕಲಾಕೃತಿ";
  if (category === "bamboo-craft") return "ಕೈಯಿಂದ ಹೆಣೆದ ಬಿದಿರಿನ ಬುಟ್ಟಿ";
  if (category === "embroidery") return "ಸಾಂಪ್ರದಾಯಿಕ ಕಸೂತಿ ಕಲಾಕೃತಿ";
  return "ಶಾಹಾಪುರ ಕೈಮಗ್ಗದ ನೀಲಿ ಸೀರೆ";
}
