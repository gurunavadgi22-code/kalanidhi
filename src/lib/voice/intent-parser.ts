import type { LanguageCode } from "@/lib/types";

export type VoiceIntentType =
  | "BROWSE_MARKETPLACE"
  | "SEARCH_PRODUCT"
  | "SHOW_PRODUCT_DETAILS"
  | "ORDER_PRODUCT"
  | "BULK_ORDER"
  | "MY_BULK_ORDERS"
  | "TRACK_ORDER"
  | "SWITCH_LANGUAGE"
  | "READ_PAGE"
  | "OPEN_SELL"
  | "CONFIRM_YES"
  | "CONFIRM_NO"
  | "UNKNOWN";

export interface ParsedVoiceIntent {
  intent: VoiceIntentType;
  query?: string;
  quantity?: number;
  targetLanguage?: LanguageCode;
  phone?: string;
  confidence: number;
  rawText: string;
}

/**
 * Rule-based bilingual intent parser (v1) supporting English (en-IN), Kannada (kn-IN),
 * and common transliterated keywords. Fast, zero-cost, and works offline.
 */
export function parseVoiceIntent(rawInput: string): ParsedVoiceIntent {
  const rawText = rawInput.trim();
  const text = rawText.toLowerCase();

  if (!text) {
    return { intent: "UNKNOWN", confidence: 0, rawText };
  }

  // 1. Confirmation yes / no (used during TTS readback before publishing)
  if (
    /^(yes|haan|han|haudu|publish|ok|okay|confirm|ಹೌದು|ಸರಿ|ಪ್ರಕಟಿಸಿ|ಒಪ್ಪಿಗೆ)\b/i.test(text) ||
    text === "ಹೌದು"
  ) {
    return { intent: "CONFIRM_YES", confidence: 0.95, rawText };
  }
  if (/^(no|na|nahi|illa|retry|cancel|stop|ಇಲ್ಲ|ಬೇಡ|ಮತ್ತೆ)\b/i.test(text) || text === "ಇಲ್ಲ") {
    return { intent: "CONFIRM_NO", confidence: 0.95, rawText };
  }

  // 2. Switch language
  if (
    text.includes("switch to kannada") ||
    text.includes("in kannada") ||
    text.includes("ಕನ್ನಡಕ್ಕೆ") ||
    text.includes("ಕನ್ನಡ ಬದಲ")
  ) {
    return { intent: "SWITCH_LANGUAGE", targetLanguage: "kn-IN", confidence: 0.96, rawText };
  }
  if (
    text.includes("switch to english") ||
    text.includes("in english") ||
    text.includes("ಇಂಗ್ಲಿಷ್‌ಗೆ") ||
    text.includes("ಇಂಗ್ಲಿಷ್ ಬದಲ")
  ) {
    return { intent: "SWITCH_LANGUAGE", targetLanguage: "en-IN", confidence: 0.96, rawText };
  }

  // 3. Read this page
  if (
    text.includes("read this page") ||
    text.includes("read page") ||
    text.includes("read aloud") ||
    text.includes("ಈ ಪುಟ ಓದಿ") ||
    text.includes("ಪುಟ ಓದಿ") ||
    text.includes("ಓದಿ ಹೇಳಿ")
  ) {
    return { intent: "READ_PAGE", confidence: 0.95, rawText };
  }

  // 4. My bulk orders ("my bulk orders" / "ನನ್ನ ಬಲ್ಕ್ ಆರ್ಡರ್")
  if (
    text.includes("my bulk") ||
    text.includes("bulk orders") ||
    text.includes("bulk enquiries") ||
    text.includes("ನನ್ನ ಬಲ್ಕ್") ||
    text.includes("ಬಲ್ಕ್ ಆರ್ಡರ್‌ಗಳು")
  ) {
    const phoneMatch = text.match(/\b(\d{10})\b/);
    return {
      intent: "MY_BULK_ORDERS",
      phone: phoneMatch ? phoneMatch[1] : undefined,
      confidence: 0.94,
      rawText,
    };
  }

  // 4b. Bulk order intent ("bulk order" / "ಬಲ್ಕ್ ಆರ್ಡರ್" / "order 50 diyas" / "50 ದೀಪ ಬೇಕು")
  const qtyMatch = text.match(/\b(\d{2,4})\b/);
  const parsedQty = qtyMatch ? Number(qtyMatch[1]) : undefined;
  const hasBulkKeyword =
    text.includes("bulk order") ||
    text.includes("bulk") ||
    text.includes("wholesale") ||
    text.includes("ಬಲ್ಕ್ ಆರ್ಡರ್") ||
    text.includes("ಬಲ್ಕ್") ||
    text.includes("ಸಗಟು");
  const hasOrderVerb =
    text.includes("order") ||
    text.includes("want") ||
    text.includes("need") ||
    text.includes("buy") ||
    text.includes("ಬೇಕು") ||
    text.includes("ಆರ್ಡರ್");

  if (hasBulkKeyword || (parsedQty !== undefined && parsedQty >= 10 && parsedQty <= 5000 && hasOrderVerb)) {
    return {
      intent: "BULK_ORDER",
      quantity: parsedQty !== undefined && parsedQty >= 10 ? parsedQty : undefined,
      query: extractProductKeywords(text),
      confidence: 0.93,
      rawText,
    };
  }

  // 5. Track order / enquiries
  if (
    text.includes("track") ||
    text.includes("my order") ||
    text.includes("my enquiry") ||
    text.includes("order status") ||
    text.includes("ಆರ್ಡರ್ ನೋಡಿ") ||
    text.includes("ಆರ್ಡರ್ ಟ್ರ್ಯಾಕ್") ||
    text.includes("ವಿಚಾರಣೆ ಸ್ಥಿತಿ")
  ) {
    const phoneMatch = text.match(/\b(\d{10})\b/);
    return {
      intent: "TRACK_ORDER",
      phone: phoneMatch ? phoneMatch[1] : undefined,
      confidence: 0.92,
      rawText,
    };
  }

  // 5. Open sell / add product flow
  if (
    text.includes("sell") ||
    text.includes("add product") ||
    text.includes("list product") ||
    text.includes("ಮಾರಾಟ") ||
    text.includes("ಉತ್ಪನ್ನ ಸೇರಿಸಿ")
  ) {
    return { intent: "OPEN_SELL", confidence: 0.9, rawText };
  }

  // 6. Order / buy intent ("I want to order the indigo saree")
  if (
    text.includes("want to order") ||
    text.includes("order the") ||
    text.includes("buy the") ||
    text.includes("i want") ||
    text.includes("ಬೇಕಾಗಿದೆ") ||
    text.includes("ಬೇಕು") ||
    text.includes("ಆರ್ಡರ್ ಮಾಡ")
  ) {
    return {
      intent: "ORDER_PRODUCT",
      query: extractProductKeywords(text),
      confidence: 0.9,
      rawText,
    };
  }

  // 7. Show product details / features ("Show features of saree")
  if (
    text.includes("feature") ||
    text.includes("detail") ||
    text.includes("about the") ||
    text.includes("ವಿವರ") ||
    text.includes("ಮಾಹಿತಿ") ||
    text.includes("ಗುಣಲಕ್ಷಣ")
  ) {
    return {
      intent: "SHOW_PRODUCT_DETAILS",
      query: extractProductKeywords(text),
      confidence: 0.88,
      rawText,
    };
  }

  // 8. Browse marketplace
  if (
    text.includes("open marketplace") ||
    text.includes("marketplace") ||
    text.includes("browse") ||
    text.includes("show crafts") ||
    text.includes("ಮಾರುಕಟ್ಟೆ") ||
    text.includes("ಎಲ್ಲಾ ಉತ್ಪನ್ನ")
  ) {
    return { intent: "BROWSE_MARKETPLACE", confidence: 0.92, rawText };
  }

  // 9. Search product
  if (
    text.includes("find") ||
    text.includes("search") ||
    text.includes("show me") ||
    text.includes("ಹುಡುಕಿ") ||
    text.includes("ತೋರಿಸಿ")
  ) {
    return {
      intent: "SEARCH_PRODUCT",
      query: extractProductKeywords(text),
      confidence: 0.86,
      rawText,
    };
  }

  // Fallback: if a craft word is spoken directly ("indigo saree", "matka", "ನೀಲಿ ಸೀರೆ"), treat as search
  const craftKeyword = extractProductKeywords(text);
  if (craftKeyword) {
    return { intent: "SEARCH_PRODUCT", query: craftKeyword, confidence: 0.7, rawText };
  }

  return { intent: "UNKNOWN", confidence: 0.3, rawText };
}

function extractProductKeywords(text: string): string {
  const knownTerms: Array<{ match: string[]; value: string }> = [
    { match: ["indigo", "ನೀಲಿ"], value: "indigo" },
    { match: ["maroon", "red", "ಕೆಂಪು"], value: "maroon" },
    { match: ["green", "ilkal", "kondi", "ಹಸಿರು", "ಇಳಕಲ್"], value: "ilkal" },
    { match: ["matka", "pot", "ಮಡಿಕೆ"], value: "matka" },
    { match: ["diya", "diyas", "ದೀಪ"], value: "diya" },
    { match: ["runner", "runners", "ರನ್ನರ್"], value: "runner" },
    { match: ["bangle", "bangles", "ಬಳೆ"], value: "bangles" },
    { match: ["cushion", "ಕುಶನ್"], value: "cushion" },
    { match: ["planter", "ಕುಂಡ"], value: "planter" },
    { match: ["soopa", "tray", "ಸೂಪ", "ಮರ"], value: "soopa" },
    { match: ["lamp", "lampshade", "ಲ್ಯಾಂಪ್"], value: "lampshade" },
    { match: ["bamboo", "basket", "ಬಿದಿರು", "ಬುಟ್ಟಿ"], value: "bamboo" },
    { match: ["saree", "sari", "ಸೀರೆ"], value: "saree" },
  ];

  const hits = knownTerms.filter((t) => t.match.some((m) => text.includes(m))).map((t) => t.value);
  if (hits.length > 0) return hits[0];

  return text
    .replace(/\b(find|search|show|me|open|features|feature|of|the|details|detail|i|want|need|to|order|buy|for|bulk|wholesale|pieces|piece|sets|set|meters|meter|my|orders|enquiries)\b/gi, "")
    .replace(/\b\d+\b/g, "")
    .replace(/(ಹುಡುಕಿ|ತೋರಿಸಿ|ವಿವರ|ಬೇಕು|ಆರ್ಡರ್|ಬಲ್ಕ್|ಸಗಟು|ನನ್ನ)/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
