import { getServerEnv } from "@/lib/env";
import type { CatalogGenerationResult } from "@/lib/types";
import { CRAFT_CATEGORIES, calculateFairPrice } from "@/lib/ai/pricing";
import { checkGroqBudget } from "@/lib/ai/rate-limit";

const ALLOWED_CATEGORIES: readonly string[] = CRAFT_CATEGORIES;

/**
 * Generates bilingual (Kannada + English) product catalog copy and fair price breakdown.
 * Primary: Groq Free Tier (guarded conservatively at 10 RPM / 100 RPD).
 * Fallback: smart deterministic craft generator covering all 8 craft categories.
 */
export async function generateCatalogEntry(params: {
  transcript: string;
  craftHint?: string;
  categoryHint?: string;
  materialCost?: number;
  labourHours?: number;
  hourlyWage?: number;
  packagingCost?: number;
  transportCost?: number;
  marginPercent?: number;
}): Promise<CatalogGenerationResult> {
  const inferredCategory =
    params.categoryHint && ALLOWED_CATEGORIES.includes(params.categoryHint)
      ? params.categoryHint
      : inferCategoryFromText(`${params.transcript} ${params.craftHint || ""}`);

  const pricing = calculateFairPrice({
    category: inferredCategory,
    transcript: params.transcript,
    materialHint: params.materialCost,
    hoursHint: params.labourHours,
    hourlyRateHint: params.hourlyWage,
    packagingHint: params.packagingCost,
    transportHint: params.transportCost,
    marginPercent: params.marginPercent,
  });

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
                content: `You help Indian artisans turn a short spoken description into a warm, authentic bilingual product listing.
Return ONLY valid JSON with keys:
- title_en (short, clear English title)
- title_kn (natural Kannada title)
- description_en (2 crisp sentences highlighting craft heritage)
- description_kn (2 crisp sentences in natural Kannada)
- category (one of: ${CRAFT_CATEGORIES.join(", ")})
- tags (array of 3-5 lowercase tags)`,
              },
              {
                role: "user",
                content: `Spoken note: "${params.transcript}"
Detected craft: "${params.craftHint || "Indian handmade craft"}"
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
            title_en: parsed.title_en || buildFallbackTitleEn(safeCategory, params.transcript),
            title_kn: parsed.title_kn || buildFallbackTitleKn(safeCategory, params.transcript),
            description_en:
              parsed.description_en ||
              `Handcrafted in India using traditional techniques. ${params.transcript}`.trim(),
            description_kn:
              parsed.description_kn || buildFallbackDescriptionKn(safeCategory),
            category: safeCategory,
            tags: Array.isArray(parsed.tags)
              ? parsed.tags.slice(0, 5)
              : buildFallbackTags(safeCategory),
            price_min: pricing.price_min,
            price_max: pricing.price_max,
            price_breakdown: pricing.price_breakdown,
            provider: "groq",
          };
        }

        rateLimitNote =
          res.status === 429
            ? "Groq rate limit hit (429); switched to smart local craft generator. All fields are editable."
            : `Groq returned HTTP ${res.status}; using smart local craft generator. All fields are editable.`;
      } catch {
        rateLimitNote = "Groq unreachable; using smart local craft generator. All fields are editable.";
      }
    }
  } else {
    rateLimitNote = "Smart local catalog generator used (LLM key not configured on server). All predicted fields and costs below are fully editable.";
  }

  return {
    title_en: buildFallbackTitleEn(inferredCategory, params.transcript),
    title_kn: buildFallbackTitleKn(inferredCategory, params.transcript),
    description_en: params.transcript.trim()
      ? `Authentic handmade ${categoryLabel(inferredCategory)} crafted by skilled Indian artisans. Artisan note: "${params.transcript.trim()}"`
      : `Authentic handmade ${categoryLabel(inferredCategory)} crafted directly by skilled Indian village artisans using traditional materials.`,
    description_kn: buildFallbackDescriptionKn(inferredCategory),
    category: inferredCategory,
    tags: buildFallbackTags(inferredCategory),
    price_min: pricing.price_min,
    price_max: pricing.price_max,
    price_breakdown: pricing.price_breakdown,
    provider: "fallback",
    rate_limit_note: rateLimitNote,
  };
}

function categoryLabel(category: string): string {
  const labels: Record<string, string> = {
    "handloom-saree": "handloom saree",
    terracotta: "terracotta pottery piece",
    "bamboo-craft": "handwoven bamboo craft",
    embroidery: "hand-embroidered textile",
    "wooden-craft": "hand-carved wooden craft",
    "traditional-painting": "traditional folk painting",
    "handmade-jewellery": "handmade artisan jewellery",
    "home-decor": "handcrafted home decor accent",
  };
  return labels[category] || "handmade craft";
}

function inferCategoryFromText(text: string): string {
  const t = text.toLowerCase();
  if (
    t.includes("ಮಡಿಕೆ") ||
    t.includes("ದೀಪ") ||
    t.includes("ಕುಂಡ") ||
    t.includes("pot") ||
    t.includes("matka") ||
    t.includes("diya") ||
    t.includes("clay") ||
    t.includes("terracotta") ||
    t.includes("vase") ||
    t.includes("planter") ||
    t.includes("मटका") ||
    t.includes("मिट्टी")
  ) {
    return "terracotta";
  }
  if (
    t.includes("ಬಿದಿರು") ||
    t.includes("ಬುಟ್ಟಿ") ||
    t.includes("bamboo") ||
    t.includes("basket") ||
    t.includes("soopa") ||
    t.includes("बांस")
  ) {
    return t.includes("lamp") ? "home-decor" : "bamboo-craft";
  }
  if (
    t.includes("ಮರ") ||
    t.includes("wood") ||
    t.includes("toy") ||
    t.includes("channapatna") ||
    t.includes("bowl") ||
    t.includes("carv") ||
    t.includes("लकड़ी")
  ) {
    return "wooden-craft";
  }
  if (
    t.includes("ಚಿತ್ರ") ||
    t.includes("paint") ||
    t.includes("warli") ||
    t.includes("madhubani") ||
    t.includes("pattachitra") ||
    t.includes("पेंटिंग")
  ) {
    return "traditional-painting";
  }
  if (
    t.includes("ಬಳೆ") ||
    t.includes("ಆಭರಣ") ||
    t.includes("jewel") ||
    t.includes("bangle") ||
    t.includes("earring") ||
    t.includes("jhumka") ||
    t.includes("necklace") ||
    t.includes("झुमका")
  ) {
    return "handmade-jewellery";
  }
  if (
    t.includes("cushion") ||
    t.includes("lamp") ||
    t.includes("decor") ||
    t.includes("wall hanging") ||
    t.includes("ಲ್ಯಾಂಪ್") ||
    t.includes("ಕುಶನ್")
  ) {
    return "home-decor";
  }
  if (
    t.includes("ಕಸೂತಿ") ||
    t.includes("embroid") ||
    t.includes("kasuti") ||
    t.includes("runner") ||
    t.includes("dupatta") ||
    t.includes("कढ़ाई")
  ) {
    return "embroidery";
  }
  return "handloom-saree";
}

function buildFallbackTitleEn(category: string, transcript: string): string {
  const lower = transcript.toLowerCase();
  if (category === "terracotta") {
    if (lower.includes("diya") || lower.includes("ದೀಪ")) return "Hand-Carved Terracotta Diya Set";
    if (lower.includes("vase") || lower.includes("planter") || lower.includes("ಕುಂಡ")) return "Hand-Painted Terracotta Vase & Planter";
    return "Hand-Thrown Terracotta Cooling Matka";
  }
  if (category === "bamboo-craft") {
    if (lower.includes("soopa") || lower.includes("tray")) return "Woven Bamboo Winnowing Tray";
    return "Handwoven Bamboo Harvest Basket";
  }
  if (category === "wooden-craft") {
    if (lower.includes("toy") || lower.includes("channapatna")) return "Channapatna Lacquered Wooden Toy Set";
    return "Hand-Carved Rosewood Serving Bowl";
  }
  if (category === "traditional-painting") return "Hand-Painted Traditional Warli Folk Art";
  if (category === "handmade-jewellery") {
    if (lower.includes("jhumka") || lower.includes("earring")) return "Handcrafted Terracotta Jhumka Earrings";
    return "Handcrafted Silk-Thread Bangles Set";
  }
  if (category === "home-decor") {
    if (lower.includes("lamp")) return "Handwoven Bamboo Pendant Lampshade";
    return "Hand-Embroidered Patchwork Cushion Cover";
  }
  if (category === "embroidery") {
    if (lower.includes("runner")) return "Kasuti Hand-Embroidered Table Runner";
    return "Traditional Kasuti Embroidered Textile";
  }
  if (lower.includes("maroon") || lower.includes("red") || lower.includes("ಕೆಂಪು")) {
    return "Maroon Zari Handloom Silk Saree";
  }
  if (lower.includes("green") || lower.includes("ಹಸಿರು")) {
    return "Forest Green Ilkal Kondi Saree";
  }
  if (lower.includes("mustard") || lower.includes("yellow") || lower.includes("ಹಳದಿ")) {
    return "Mustard Cotton Kasuti-Border Saree";
  }
  return "Indigo Shahapur Handloom Saree";
}

function buildFallbackTitleKn(category: string, transcript: string): string {
  const lower = transcript.toLowerCase();
  if (category === "terracotta") {
    if (lower.includes("diya") || lower.includes("ದೀಪ")) return "ಕೈಯಿಂದ ಕೆತ್ತಿದ ಮಣ್ಣಿನ ದೀಪಗಳ ಸೆಟ್";
    if (lower.includes("vase") || lower.includes("planter")) return "ಕೈಯಿಂದ ಬಣ್ಣ ಹಚ್ಚಿದ ಮಣ್ಣಿನ ಹೂದಾನಿ";
    return "ಕೈಯಿಂದ ತಯಾರಿಸಿದ ತಂಪು ನೀರಿನ ಮಣ್ಣಿನ ಮಡಿಕೆ";
  }
  if (category === "bamboo-craft") return "ಕೈಯಿಂದ ಹೆಣೆದ ಬಿದಿರಿನ ಬುಟ್ಟಿ";
  if (category === "wooden-craft") return "ಕೈಯಿಂದ ಕೆತ್ತಿದ ಮರದ ಕಲಾಕೃತಿ";
  if (category === "traditional-painting") return "ಸಾಂಪ್ರದಾಯಿಕ ಕೈಚಿತ್ರಕಲೆ";
  if (category === "handmade-jewellery") return "ಕೈಯಿಂದ ಮಾಡಿದ ಆಭರಣಗಳ ಸೆಟ್";
  if (category === "home-decor") return "ಮನೆಯ ಅಲಂಕಾರಿಕ ಕರಕುಶಲ ವಸ್ತು";
  if (category === "embroidery") return "ಸಾಂಪ್ರದಾಯಿಕ ಕಸೂತಿ ಕಲಾಕೃತಿ";
  return "ಶಾಹಾಪುರ ಕೈಮಗ್ಗದ ಸೀರೆ";
}

function buildFallbackDescriptionKn(category: string): string {
  const map: Record<string, string> = {
    "handloom-saree": "ನೈಸರ್ಗಿಕ ಬಣ್ಣಗಳು ಮತ್ತು ಸಾಂಪ್ರದಾಯಿಕ ಕೈಮಗ್ಗ ತಂತ್ರದಿಂದ ಕಲಾವಿದರು ನೇಯ್ದ ಅಸಲಿ ಸೀರೆ.",
    terracotta: "ಶುದ್ಧ ಕೆಂಪು ಮಣ್ಣಿನಿಂದ ಚಕ್ರದ ಮೇಲೆ ತಯಾರಿಸಿ ಸಾಂಪ್ರದಾಯಿಕವಾಗಿ ಸುಟ್ಟ ಪರಿಸರ ಸ್ನೇಹಿ ಮಣ್ಣಿನ ಕಲಾಕೃತಿ.",
    "bamboo-craft": "ನೈಸರ್ಗಿಕ ಬಿದಿರಿನ ಪಟ್ಟಿಗಳಿಂದ ಕೈಯಿಂದ ಹೆಣೆದ ಗಟ್ಟಿಯಾದ ಮತ್ತು ಪರಿಸರ ಸ್ನೇಹಿ ಉತ್ಪನ್ನ.",
    embroidery: "ಸಾಂಪ್ರದಾಯಿಕ ಕಸೂತಿ ಹೊಲಿಗೆಗಳಿಂದ ಕೈಯಿಂದ ಅಲಂಕರಿಸಿದ ಸುಂದರ ಕಲಾಕೃತಿ.",
    "wooden-craft": "ಸಾಂಪ್ರದಾಯಿಕ ಕಲಾವಿದರಿಂದ ಕೈಯಿಂದ ಕೆತ್ತಲ್ಪಟ್ಟ ಶುದ್ಧ ಮರದ ಕಲಾಕೃತಿ.",
    "traditional-painting": "ನೈಸರ್ಗಿಕ ಬಣ್ಣಗಳೊಂದಿಗೆ ಕೈಯಿಂದ ಚಿತ್ರಿಸಿದ ಭಾರತೀಯ ಜಾನಪದ ಕಲಾಕೃತಿ.",
    "handmade-jewellery": "ರೇಷ್ಮೆ ದಾರ ಮತ್ತು ಮಣಿಗಳಿಂದ ಕೈಯಿಂದ ತಯಾರಿಸಿದ ಹಬ್ಬದ ಆಭರಣ.",
    "home-decor": "ನಿಮ್ಮ ಮನೆಗೆ ಸಾಂಪ್ರದಾಯಿಕ ಸೊಬಗು ನೀಡುವ ಕೈಯಿಂದ ತಯಾರಿಸಿದ ಅಲಂಕಾರಿಕ ವಸ್ತು.",
  };
  return map[category] || map["handloom-saree"];
}

function buildFallbackTags(category: string): string[] {
  return [category, "handmade", "indian-craft", "direct-artisan"];
}
