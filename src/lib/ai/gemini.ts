import { getServerEnv } from "@/lib/env";
import type { CraftRecognitionResult } from "@/lib/types";

const ALLOWED_CATEGORIES = ["handloom-saree", "terracotta", "bamboo-craft", "embroidery"];

/**
 * Multimodal photo -> craft category recognition using Gemini Free Tier.
 * API key stays strictly server-side. Gracefully falls back when unconfigured or rate-limited.
 */
export async function recognizeCraftFromImage(params: {
  base64Data: string;
  mimeType: string;
  fileNameHint?: string;
}): Promise<CraftRecognitionResult> {
  const { geminiApiKey, geminiModel } = getServerEnv();

  if (geminiApiKey && params.base64Data) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${encodeURIComponent(geminiApiKey)}`;
      const prompt = `You are a craft classifier for Indian handicrafts in Belagavi, Karnataka.
Inspect this product photo and reply with ONLY valid JSON (no markdown):
{
  "craft_name": "short English name e.g. Handloom Indigo Saree",
  "category": one of ["handloom-saree", "terracotta", "bamboo-craft", "embroidery"],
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
          craft_name: parsed.craft_name || "Handcrafted Belagavi Product",
          category,
          colors: Array.isArray(parsed.colors) ? parsed.colors.slice(0, 4) : [],
          materials: Array.isArray(parsed.materials) ? parsed.materials.slice(0, 4) : [],
          motifs: Array.isArray(parsed.motifs) ? parsed.motifs.slice(0, 4) : [],
          confidence: typeof parsed.confidence === "number" ? parsed.confidence : 0.85,
          provider: "gemini",
        };
      }
    } catch {
      // Fall through to deterministic hint-based recognition
    }
  }

  const hint = (params.fileNameHint || "").toLowerCase();
  if (hint.includes("pot") || hint.includes("matka") || hint.includes("diya") || hint.includes("clay")) {
    return {
      craft_name: "Terracotta Clay Craft",
      category: "terracotta",
      colors: ["terracotta", "burnt red"],
      materials: ["red clay"],
      motifs: ["hand-etched rim"],
      confidence: 0.65,
      provider: "fallback",
    };
  }
  if (hint.includes("bamboo") || hint.includes("basket") || hint.includes("soopa")) {
    return {
      craft_name: "Woven Bamboo Basketry",
      category: "bamboo-craft",
      colors: ["natural bamboo"],
      materials: ["split bamboo"],
      motifs: ["cross-weave"],
      confidence: 0.65,
      provider: "fallback",
    };
  }

  return {
    craft_name: "Shahapur Handloom Saree",
    category: "handloom-saree",
    colors: ["indigo", "gold"],
    materials: ["cotton-silk"],
    motifs: ["temple border"],
    confidence: 0.62,
    provider: "fallback",
  };
}
