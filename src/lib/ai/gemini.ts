import { getServerEnv } from "@/lib/env";
import { CRAFT_CATEGORIES } from "@/lib/ai/pricing";
import type { CraftRecognitionResult } from "@/lib/types";

const ALLOWED_CATEGORIES: readonly string[] = CRAFT_CATEGORIES;

export interface ExtendedCraftRecognitionResult extends CraftRecognitionResult {
  note?: string;
}

/**
 * Multimodal photo -> craft category recognition using Gemini Free Tier.
 * API key stays strictly server-side. Gracefully falls back when unconfigured or rate-limited.
 */
export async function recognizeCraftFromImage(params: {
  base64Data: string;
  mimeType: string;
  fileNameHint?: string;
}): Promise<ExtendedCraftRecognitionResult> {
  const { geminiApiKey, geminiModel } = getServerEnv();
  let fallbackNote: string | undefined;

  if (geminiApiKey && params.base64Data) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${encodeURIComponent(geminiApiKey)}`;
      const prompt = `You are a craft classifier for handmade Indian handicrafts.
Inspect this product photo and reply with ONLY valid JSON (no markdown):
{
  "craft_name": "short English name e.g. Handwoven Indigo Saree or Terracotta Water Matka",
  "category": one of ["handloom-saree", "terracotta", "bamboo-craft", "embroidery", "wooden-craft", "traditional-painting", "handmade-jewellery", "home-decor"],
  "colors": ["color1", "color2"],
  "materials": ["material1"],
  "motifs": ["motif1"],
  "confidence": 0.0 to 1.0
}`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inline_data: {
                    mime_type: params.mimeType || "image/jpeg",
                    data: params.base64Data,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
          },
        }),
      });

      if (res.ok) {
        const json = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const parsed = JSON.parse(rawText) as Partial<CraftRecognitionResult>;
        const category = ALLOWED_CATEGORIES.includes(parsed.category || "")
          ? (parsed.category as string)
          : "handloom-saree";

        return {
          craft_name: parsed.craft_name || "Handcrafted Indian Product",
          category,
          colors: Array.isArray(parsed.colors) ? parsed.colors.slice(0, 4) : [],
          materials: Array.isArray(parsed.materials) ? parsed.materials.slice(0, 4) : [],
          motifs: Array.isArray(parsed.motifs) ? parsed.motifs.slice(0, 4) : [],
          confidence: typeof parsed.confidence === "number" ? parsed.confidence : 0.85,
          provider: "gemini",
        };
      }
      fallbackNote = `Gemini vision returned HTTP ${res.status}. You can pick the category manually below.`;
    } catch {
      fallbackNote = "Gemini vision unreachable. You can confirm or edit the category manually below.";
    }
  } else if (!geminiApiKey) {
    fallbackNote = "Smart local classifier used (Gemini vision key not configured). Please confirm or edit the craft category below.";
  }

  const hint = (params.fileNameHint || "").toLowerCase();
  if (
    hint.includes("pot") ||
    hint.includes("matka") ||
    hint.includes("diya") ||
    hint.includes("clay") ||
    hint.includes("terracotta") ||
    hint.includes("vase") ||
    hint.includes("planter")
  ) {
    return {
      craft_name: hint.includes("diya")
        ? "Carved Terracotta Diya Set"
        : hint.includes("vase") || hint.includes("planter")
          ? "Hand-Painted Terracotta Vase"
          : "Hand-Thrown Terracotta Matka",
      category: "terracotta",
      colors: ["terracotta", "burnt red"],
      materials: ["red clay"],
      motifs: ["hand-etched band"],
      confidence: 0.72,
      provider: "fallback",
      note: fallbackNote,
    };
  }
  if (
    hint.includes("bamboo") ||
    hint.includes("basket") ||
    hint.includes("soopa") ||
    hint.includes("cane")
  ) {
    return {
      craft_name: hint.includes("lamp")
        ? "Handwoven Bamboo Pendant Lamp"
        : "Woven Bamboo Basketry",
      category: hint.includes("lamp") ? "home-decor" : "bamboo-craft",
      colors: ["natural bamboo", "warm tan"],
      materials: ["split bamboo"],
      motifs: ["cross-weave"],
      confidence: 0.72,
      provider: "fallback",
      note: fallbackNote,
    };
  }
  if (hint.includes("wood") || hint.includes("toy") || hint.includes("bowl") || hint.includes("channapatna") || hint.includes("carv")) {
    return {
      craft_name: hint.includes("toy") ? "Channapatna Wooden Toy Set" : "Hand-Carved Wooden Craft",
      category: "wooden-craft",
      colors: ["natural wood", "lacquer"],
      materials: ["seasoned wood"],
      motifs: ["turned finish"],
      confidence: 0.7,
      provider: "fallback",
      note: fallbackNote,
    };
  }
  if (hint.includes("paint") || hint.includes("warli") || hint.includes("madhubani") || hint.includes("art") || hint.includes("canvas")) {
    return {
      craft_name: "Traditional Folk Art Painting",
      category: "traditional-painting",
      colors: ["earth ochre", "white", "indigo"],
      materials: ["cotton canvas", "natural pigment"],
      motifs: ["folk storytelling"],
      confidence: 0.7,
      provider: "fallback",
      note: fallbackNote,
    };
  }
  if (hint.includes("bangle") || hint.includes("jewel") || hint.includes("earring") || hint.includes("jhumka") || hint.includes("necklace")) {
    return {
      craft_name: hint.includes("jhumka") || hint.includes("earring")
        ? "Handmade Jhumka Earrings"
        : "Handcrafted Thread Jewellery",
      category: "handmade-jewellery",
      colors: ["gold", "crimson"],
      materials: ["silk thread", "beads"],
      motifs: ["festive wrap"],
      confidence: 0.7,
      provider: "fallback",
      note: fallbackNote,
    };
  }
  if (hint.includes("runner") || hint.includes("cushion") || hint.includes("embroid") || hint.includes("kasuti")) {
    return {
      craft_name: hint.includes("cushion") ? "Kasuti Cushion Cover" : "Kasuti Embroidered Textile",
      category: hint.includes("cushion") ? "home-decor" : "embroidery",
      colors: ["indigo", "terracotta"],
      materials: ["cotton", "silk thread"],
      motifs: ["kasuti star"],
      confidence: 0.7,
      provider: "fallback",
      note: fallbackNote,
    };
  }
  if (hint.includes("lamp") || hint.includes("decor") || hint.includes("hanging")) {
    return {
      craft_name: "Handcrafted Home Decor Piece",
      category: "home-decor",
      colors: ["warm cream", "earth brown"],
      materials: ["natural fibres"],
      motifs: ["minimalist craft"],
      confidence: 0.68,
      provider: "fallback",
      note: fallbackNote,
    };
  }

  return {
    craft_name: "Handwoven Indian Saree",
    category: "handloom-saree",
    colors: ["indigo", "gold"],
    materials: ["cotton-silk"],
    motifs: ["temple border"],
    confidence: 0.55,
    provider: "fallback",
    note: fallbackNote,
  };
}
