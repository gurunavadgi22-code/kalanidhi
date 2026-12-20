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
 * Rule-based multilingual intent parser (v1) supporting English (en-IN), Kannada (kn-IN),
 * Hindi (hi-IN), Marathi (mr-IN), and common transliterated keywords.
 * Zero-cost and works offline.
 */
export function parseVoiceIntent(rawInput: string): ParsedVoiceIntent {
  const rawText = rawInput.trim();
  const text = rawText.toLowerCase();

  if (!text) {
    return { intent: "UNKNOWN", confidence: 0, rawText };
  }

  // 1. Confirmation yes / no (used during TTS readback before publishing)
  if (
    /^(yes|haan|han|haudu|publish|ok|okay|confirm|ಹೌದು|ಸರಿ|ಪ್ರಕಟಿಸಿ|ಒಪ್ಪಿಗೆ|हाँ|हां|हो|होय|ठीक|प्रकाशित|प्रसिद्ध)\b/i.test(text) ||
    text === "ಹೌದು" ||
    text === "हाँ" ||
    text === "हां" ||
    text === "हो" ||
    text === "होय"
  ) {
    return { intent: "CONFIRM_YES", confidence: 0.95, rawText };
  }
  if (
    /^(no|na|nahi|illa|retry|cancel|stop|ಇಲ್ಲ|ಬೇಡ|ಮತ್ತೆ|नहीं|नही|नाही|नको|रद्द|पुन्हा)\b/i.test(text) ||
    text === "ಇಲ್ಲ" ||
    text === "नहीं" ||
    text === "नाही"
  ) {
    return { intent: "CONFIRM_NO", confidence: 0.95, rawText };
  }

  // 2. Switch language (kn-IN, en-IN, hi-IN, mr-IN)
  if (
    text.includes("switch to kannada") ||
    text.includes("in kannada") ||
    text.includes("ಕನ್ನಡಕ್ಕೆ") ||
    text.includes("ಕನ್ನಡ ಬದಲ") ||
    text.includes("कन्नड़ में") ||
    text.includes("कन्नडमध्ये")
  ) {
    return { intent: "SWITCH_LANGUAGE", targetLanguage: "kn-IN", confidence: 0.96, rawText };
  }
  if (
    text.includes("switch to english") ||
    text.includes("in english") ||
    text.includes("ಇಂಗ್ಲಿಷ್‌ಗೆ") ||
    text.includes("ಇಂಗ್ಲಿಷ್ ಬದಲ") ||
    text.includes("अंग्रेजी में") ||
    text.includes("इंग्लिश में") ||
    text.includes("इंग्रजीमध्ये") ||
    text.includes("इंग्रजीत")
  ) {
    return { intent: "SWITCH_LANGUAGE", targetLanguage: "en-IN", confidence: 0.96, rawText };
  }
  if (
    text.includes("switch to hindi") ||
    text.includes("in hindi") ||
    text.includes("हिंदी में") ||
    text.includes("हिन्दी में") ||
    text.includes("हिंदीमध्ये") ||
    text.includes("ಹಿಂದಿಗೆ")
  ) {
    return { intent: "SWITCH_LANGUAGE", targetLanguage: "hi-IN", confidence: 0.96, rawText };
  }
  if (
    text.includes("switch to marathi") ||
    text.includes("in marathi") ||
    text.includes("मराठी में") ||
    text.includes("मराठीमध्ये") ||
    text.includes("मराठीत") ||
    text.includes("ಮರಾಠಿಗೆ")
  ) {
    return { intent: "SWITCH_LANGUAGE", targetLanguage: "mr-IN", confidence: 0.96, rawText };
  }

  // 3. Read this page
  if (
    text.includes("read this page") ||
    text.includes("read page") ||
    text.includes("read aloud") ||
    text.includes("ಈ ಪುಟ ಓದಿ") ||
    text.includes("ಪುಟ ಓದಿ") ||
    text.includes("ಓದಿ ಹೇಳಿ") ||
    text.includes("यह पेज पढ़ें") ||
    text.includes("पेज पढ़ें") ||
    text.includes("पढ़कर सुनाएं") ||
    text.includes("हे पान वाचा") ||
    text.includes("पान वाचा") ||
    text.includes("वाचून दाखवा")
  ) {
    return { intent: "READ_PAGE", confidence: 0.95, rawText };
  }

  // 4. My bulk orders ("my bulk orders" / "ನನ್ನ ಬಲ್ಕ್ ಆರ್ಡರ್" / "मेरे थोक ऑर्डर" / "माझे बल्क ऑर्डर")
  if (
    text.includes("my bulk") ||
    text.includes("bulk orders") ||
    text.includes("bulk enquiries") ||
    text.includes("ನನ್ನ ಬಲ್ಕ್") ||
    text.includes("ಬಲ್ಕ್ ಆರ್ಡರ್‌ಗಳು") ||
    text.includes("मेरे थोक") ||
    text.includes("थोक ऑर्डर दिखा") ||
    text.includes("माझे बल्क") ||
    text.includes("माझ्या बल्क")
  ) {
    const phoneMatch = text.match(/\b(\d{10})\b/);
    return {
      intent: "MY_BULK_ORDERS",
      phone: phoneMatch ? phoneMatch[1] : undefined,
      confidence: 0.94,
      rawText,
    };
  }

  // 4b. Bulk order intent ("bulk order" / "ಬಲ್ಕ್ ಆರ್ಡರ್" / "order 50 diyas" / "50 ದೀಪ ಬೇಕು" / "50 दीये चाहिए" / "50 दिवे पाहिजेत")
  const qtyMatch = text.match(/\b(\d{2,4})\b/);
  const parsedQty = qtyMatch ? Number(qtyMatch[1]) : undefined;
  const hasBulkKeyword =
    text.includes("bulk order") ||
    text.includes("bulk") ||
    text.includes("wholesale") ||
    text.includes("ಬಲ್ಕ್ ಆರ್ಡರ್") ||
    text.includes("ಬಲ್ಕ್") ||
    text.includes("ಸಗಟು") ||
    text.includes("थोक") ||
    text.includes("बल्क") ||
    text.includes("घाऊक");
  const hasOrderVerb =
    text.includes("order") ||
    text.includes("want") ||
    text.includes("need") ||
    text.includes("buy") ||
    text.includes("ಬೇಕು") ||
    text.includes("ಆರ್ಡರ್") ||
    text.includes("चाहिए") ||
    text.includes("ऑर्डर") ||
    text.includes("खरीद") ||
    text.includes("पाहिजे") ||
    text.includes("पाहिजेत") ||
    text.includes("खरेदी");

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
    text.includes("ವಿಚಾರಣೆ ಸ್ಥಿತಿ") ||
    text.includes("मेरा ऑर्डर") ||
    text.includes("ऑर्डर ट्रैक") ||
    text.includes("ऑर्डर दिखा") ||
    text.includes("ऑर्डर स्थिति") ||
    text.includes("माझी ऑर्डर") ||
    text.includes("ऑर्डर कुठे") ||
    text.includes("ऑर्डर दाखवा")
  ) {
    const phoneMatch = text.match(/\b(\d{10})\b/);
    return {
      intent: "TRACK_ORDER",
      phone: phoneMatch ? phoneMatch[1] : undefined,
      confidence: 0.92,
      rawText,
    };
  }

  // 6. Open sell / add product flow
  if (
    text.includes("sell") ||
    text.includes("add product") ||
    text.includes("list product") ||
    text.includes("ಮಾರಾಟ") ||
    text.includes("ಉತ್ಪನ್ನ ಸೇರಿಸಿ") ||
    text.includes("बेच") ||
    text.includes("उत्पाद जोड़") ||
    text.includes("विक") ||
    text.includes("वस्तू जोडा")
  ) {
    return { intent: "OPEN_SELL", confidence: 0.9, rawText };
  }

  // 7. Order / buy intent ("I want to order the indigo saree")
  if (
    text.includes("want to order") ||
    text.includes("order the") ||
    text.includes("buy the") ||
    text.includes("i want") ||
    text.includes("ಬೇಕಾಗಿದೆ") ||
    text.includes("ಬೇಕು") ||
    text.includes("ಆರ್ಡರ್ ಮಾಡ") ||
    text.includes("चाहिए") ||
    text.includes("मंगवा") ||
    text.includes("खरीद") ||
    text.includes("पाहिजे") ||
    text.includes("घ्यायचे") ||
    text.includes("खरेदी")
  ) {
    return {
      intent: "ORDER_PRODUCT",
      query: extractProductKeywords(text),
      confidence: 0.9,
      rawText,
    };
  }

  // 8. Show product details / features ("Show features of saree")
  if (
    text.includes("feature") ||
    text.includes("detail") ||
    text.includes("about the") ||
    text.includes("ವಿವರ") ||
    text.includes("ಮಾಹಿತಿ") ||
    text.includes("ಗುಣಲಕ್ಷಣ") ||
    text.includes("विवरण") ||
    text.includes("जानकारी") ||
    text.includes("विशेषता") ||
    text.includes("माहिती") ||
    text.includes("तपशील")
  ) {
    return {
      intent: "SHOW_PRODUCT_DETAILS",
      query: extractProductKeywords(text),
      confidence: 0.88,
      rawText,
    };
  }

  // 9. Browse marketplace
  if (
    text.includes("open marketplace") ||
    text.includes("marketplace") ||
    text.includes("browse") ||
    text.includes("show crafts") ||
    text.includes("ಮಾರುಕಟ್ಟೆ") ||
    text.includes("ಎಲ್ಲಾ ಉತ್ಪನ್ನ") ||
    text.includes("बाज़ार") ||
    text.includes("बाजार") ||
    text.includes("बाजारपेठ") ||
    text.includes("सभी उत्पाद") ||
    text.includes("सर्व वस्तू")
  ) {
    return { intent: "BROWSE_MARKETPLACE", confidence: 0.92, rawText };
  }

  // 10. Search product
  if (
    text.includes("find") ||
    text.includes("search") ||
    text.includes("show me") ||
    text.includes("ಹುಡುಕಿ") ||
    text.includes("ತೋರಿಸಿ") ||
    text.includes("खोज") ||
    text.includes("दिखा") ||
    text.includes("ढूंढ") ||
    text.includes("शोध") ||
    text.includes("दाखवा")
  ) {
    return {
      intent: "SEARCH_PRODUCT",
      query: extractProductKeywords(text),
      confidence: 0.86,
      rawText,
    };
  }

  // Fallback: if a craft word is spoken directly ("indigo saree", "matka", "ನೀಲಿ ಸೀರೆ", "नीली साड़ी", "निळी साडी"), treat as search
  const craftKeyword = extractProductKeywords(text);
  if (craftKeyword) {
    return { intent: "SEARCH_PRODUCT", query: craftKeyword, confidence: 0.7, rawText };
  }

  return { intent: "UNKNOWN", confidence: 0.3, rawText };
}

function extractProductKeywords(text: string): string {
  const knownTerms: Array<{ match: string[]; value: string }> = [
    { match: ["indigo", "ನೀಲಿ", "नीली", "नीला", "निळी", "निळा"], value: "indigo" },
    { match: ["maroon", "red", "ಕೆಂಪು", "लाल", "मरून"], value: "maroon" },
    { match: ["green", "ilkal", "kondi", "ಹಸಿರು", "ಇಳಕಲ್", "हरी", "हरा", "हिरवी", "इळकल"], value: "ilkal" },
    { match: ["matka", "pot", "ಮಡಿಕೆ", "मटका", "मडके", "मिट्टी"], value: "matka" },
    { match: ["diya", "diyas", "ದೀಪ", "दीया", "दीये", "दिया", "दिवा", "दिवे", "पणती"], value: "diya" },
    { match: ["runner", "runners", "ರನ್ನರ್", "रनर"], value: "runner" },
    { match: ["bangle", "bangles", "ಬಳೆ", "चूड़", "बांगड"], value: "bangles" },
    { match: ["cushion", "ಕುಶನ್", "कुशन", "उशी"], value: "cushion" },
    { match: ["planter", "ಕುಂಡ", "गमला", "कुंडी"], value: "planter" },
    { match: ["soopa", "tray", "ಸೂಪ", "ಮರ", "सूप", "सूपली"], value: "soopa" },
    { match: ["lamp", "lampshade", "ಲ್ಯಾಂಪ್", "लैंप", "लॅम्प"], value: "lampshade" },
    { match: ["bamboo", "basket", "ಬಿದಿರು", "ಬುಟ್ಟಿ", "बांस", "टोकरी", "बांबू", "टोपली"], value: "bamboo" },
    { match: ["saree", "sari", "ಸೀರೆ", "साड़ी", "साडी"], value: "saree" },
  ];

  const hits = knownTerms.filter((t) => t.match.some((m) => text.includes(m))).map((t) => t.value);
  if (hits.length > 0) return hits[0];

  return text
    .replace(/\b(find|search|show|me|open|features|feature|of|the|details|detail|i|want|need|to|order|buy|for|bulk|wholesale|pieces|piece|sets|set|meters|meter|my|orders|enquiries)\b/gi, "")
    .replace(/\b\d+\b/g, "")
    .replace(/(ಹುಡುಕಿ|ತೋರಿಸಿ|ವಿವರ|ಬೇಕು|ಆರ್ಡರ್|ಬಲ್ಕ್|ಸಗಟು|ನನ್ನ|खोजें|दिखाएं|चाहिए|ऑर्डर|थोक|माहिती|शोधा|दाखवा|पाहिजेत|पाहिजे|बल्क|माझी|माझे|मेरे|मेरा)/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
