import type { LanguageCode } from "@/lib/types";

export interface ParsedOnboardingProfile {
  name: string;
  place: string;
  craft: string;
  experience?: number;
  rawTranscript: string;
}

interface KnownPlace {
  displayEn: string;
  displayKn: string;
  patterns: string[];
}

const KNOWN_PLACES: KnownPlace[] = [
  {
    displayEn: "Shahapur, Belagavi",
    displayKn: "ಶಾಹಾಪುರ, ಬೆಳಗಾವಿ",
    patterns: ["shahapur belagavi", "shahapur, belagavi", "ಶಾಹಾಪುರ ಬೆಳಗಾವಿ", "ಶಾಹಾಪುರ, ಬೆಳಗಾವಿ"],
  },
  {
    displayEn: "Shahapur",
    displayKn: "ಶಾಹಾಪುರ",
    patterns: ["shahapur", "ಶಾಹಾಪುರ"],
  },
  {
    displayEn: "Khanapur",
    displayKn: "ಖಾನಾಪುರ",
    patterns: ["khanapur", "ಖಾನಾಪುರ"],
  },
  {
    displayEn: "Bailhongal",
    displayKn: "ಬೈಲಹೊಂಗಲ",
    patterns: ["bailhongal", "ಬೈಲಹೊಂಗಲ"],
  },
  {
    displayEn: "Athani",
    displayKn: "ಅಥಣಿ",
    patterns: ["athani", "ಅಥಣಿ"],
  },
  {
    displayEn: "Gokak",
    displayKn: "ಗೋಕಾಕ್",
    patterns: ["gokak", "ಗೋಕಾಕ", "ಗೋಕಾಕ್"],
  },
  {
    displayEn: "Chikkodi",
    displayKn: "ಚಿಕ್ಕೋಡಿ",
    patterns: ["chikkodi", "chikodi", "ಚಿಕ್ಕೋಡಿ"],
  },
  {
    displayEn: "Belagavi",
    displayKn: "ಬೆಳಗಾವಿ",
    patterns: ["belagavi", "belgaum", "ಬೆಳಗಾವಿ"],
  },
  {
    displayEn: "Mysore",
    displayKn: "ಮೈಸೂರು",
    patterns: ["mysore", "mysuru", "ಮೈಸೂರಿನಿಂದ", "ಮೈಸೂರಿನ", "ಮೈಸೂರು", "ಮೈಸೂರ"],
  },
  {
    displayEn: "Ilkal",
    displayKn: "ಇಳಕಲ್",
    patterns: ["ilkal", "ಇಳಕಲ್", "ಇಳಕಲ್ಲ"],
  },
  {
    displayEn: "Dharwad",
    displayKn: "ಧಾರವಾಡ",
    patterns: ["dharwad", "ಧಾರವಾಡ"],
  },
  {
    displayEn: "Hubballi",
    displayKn: "ಹುಬ್ಬಳ್ಳಿ",
    patterns: ["hubballi", "hubli", "ಹುಬ್ಬಳ್ಳಿ"],
  },
  {
    displayEn: "Bagalkot",
    displayKn: "ಬಾಗಲಕೋಟೆ",
    patterns: ["bagalkot", "ಬಾಗಲಕೋಟೆ"],
  },
  {
    displayEn: "Bengaluru",
    displayKn: "ಬೆಂಗಳೂರು",
    patterns: ["bengaluru", "bangalore", "ಬೆಂಗಳೂರಿನಿಂದ", "ಬೆಂಗಳೂರಿನ", "ಬೆಂಗಳೂರು"],
  },
  {
    displayEn: "Kalaburagi",
    displayKn: "ಕಲಬುರಗಿ",
    patterns: ["kalaburagi", "gulbarga", "ಕಲಬುರಗಿ"],
  },
  {
    displayEn: "Vijayapura",
    displayKn: "ವಿಜಯಪುರ",
    patterns: ["vijayapura", "bijapur", "ವಿಜಯಪುರ"],
  },
  {
    displayEn: "Gadag",
    displayKn: "ಗದಗ",
    patterns: ["gadag", "ಗದಗ"],
  },
  {
    displayEn: "Haveri",
    displayKn: "ಹಾವೇರಿ",
    patterns: ["haveri", "ಹಾವೇರಿ"],
  },
  {
    displayEn: "Shivamogga",
    displayKn: "ಶಿವಮೊಗ್ಗ",
    patterns: ["shivamogga", "shimoga", "ಶಿವಮೊಗ್ಗ"],
  },
  {
    displayEn: "Udupi",
    displayKn: "ಉಡುಪಿ",
    patterns: ["udupi", "ಉಡುಪಿ"],
  },
];

const CRAFT_RULES: Array<{ label: string; keywords: string[] }> = [
  {
    label: "Handloom Sarees",
    keywords: [
      "handloom",
      "weaving",
      "weaver",
      "weave",
      "saree",
      "sari",
      "loom",
      "ಕೈಮಗ್ಗ",
      "ನೇಯ್ಗೆ",
      "ನೇಯುತ್ತೇನೆ",
      "ನೇಯುತ್ತಿದ್ದೇನೆ",
      "ಸೀರೆ",
      "ನೇಕಾರ",
    ],
  },
  {
    label: "Terracotta & Pottery",
    keywords: [
      "pottery",
      "terracotta",
      "potter",
      "clay",
      "matka",
      "diya",
      "pots",
      "ಮಡಿಕೆ",
      "ಕುಂಬಾರ",
      "ಮಣ್ಣಿನ",
      "ದೀಪ",
    ],
  },
  {
    label: "Bamboo Craft",
    keywords: ["bamboo", "basket", "basketry", "soopa", "ಬಿದಿರು", "ಬಿದಿರಿನ", "ಬುಟ್ಟಿ", "ಸೂಪ"],
  },
  {
    label: "Embroidery",
    keywords: ["embroidery", "embroider", "kasuti", "stitch", "ಕಸೂತಿ", "ಹೊಲಿಗೆ"],
  },
];

const ENGLISH_NAME_BOUNDARIES = new Set([
  "from",
  "in",
  "at",
  "live",
  "living",
  "based",
  "and",
  "who",
  "make",
  "making",
  "do",
  "doing",
  "work",
  "working",
  "weave",
  "weaving",
  "for",
  "with",
  "my",
  "i",
  "craft",
  "handloom",
  "pottery",
  "terracotta",
  "bamboo",
  "embroidery",
  "saree",
  "sarees",
  "kasuti",
]);

const KANNADA_STOP_MARKERS = [
  "ಊರು",
  "ನಾನು",
  "ವಾಸ",
  "ಕೈಮಗ್ಗ",
  "ನೇಯ್ಗೆ",
  "ಮಡಿಕೆ",
  "ಕುಂಬಾರ",
  "ಬಿದಿರು",
  "ಬಿದಿರಿನ",
  "ಕಸೂತಿ",
  "ಮಾಡುತ್ತೇನೆ",
  "ಕೆಲಸ",
  "ವರ್ಷ",
  "ಸೀರೆ",
];

function hasKannadaScript(text: string): boolean {
  return /[\u0C80-\u0CFF]/.test(text);
}

function cleanToken(token: string): string {
  return token.replace(/^[,.;:!?'"()]+|[,.;:!?'"()]+$/g, "").trim();
}

function stripKannadaOriginSuffix(raw: string): string {
  let s = cleanToken(raw);
  s = s.replace(/(ನಿಂದ|ಯಿಂದ|ದಿಂದ|ಇಂದ|ನಲ್ಲಿ|ದಲ್ಲಿ|ಇಲ್ಲಿ)$/u, "").trim();
  // Clean oblique stem ending like "ಮೈಸೂರಿ" -> "ಮೈಸೂರು"
  s = s.replace(/ೂರಿ$/u, "ೂರು");
  return s;
}

function extractName(transcript: string): string {
  const cleaned = transcript.trim();
  if (!cleaned) return "";

  const patterns = [
    /(?:my\s+name\s+is|i\s+am|i['’]m|this\s+is)\s+(.+)/i,
    /(?:ನನ್ನ\s+ಹೆಸರು|ನಾನು)\s+(.+)/u,
  ];

  let candidate = "";
  let matchedPattern = false;

  for (const re of patterns) {
    const m = cleaned.match(re);
    if (m?.[1]) {
      candidate = m[1];
      matchedPattern = true;
      break;
    }
  }

  if (!matchedPattern) {
    // Fallback: take first 1-2 words before "from" or a Kannada origin token (e.g., "...ನಿಂದ")
    const beforeFrom = cleaned.split(/\s+(?:from|live\s+in|living\s+in|based\s+in|in)\s+/i)[0];
    candidate = beforeFrom.split(/[,.;!?]/)[0];
  }

  // Stop at the first clause delimiter
  candidate = candidate.split(/[,.;!?]/)[0].trim();
  const words = candidate.split(/\s+/).filter(Boolean);

  const kept: string[] = [];
  for (const rawWord of words) {
    const w = cleanToken(rawWord);
    if (!w) continue;
    const lower = w.toLowerCase();

    if (ENGLISH_NAME_BOUNDARIES.has(lower)) break;
    if (/(ನಿಂದ|ಯಿಂದ|ದಿಂದ|ಇಂದ|ನಲ್ಲಿ|ದಲ್ಲಿ)$/u.test(w)) break;
    if (KANNADA_STOP_MARKERS.some((marker) => w === marker || w.startsWith(marker))) break;

    kept.push(w);
    if (kept.length >= 2 && !matchedPattern) break;
    if (kept.length >= 3) break;
  }

  return kept.join(" ").trim();
}

function extractPlace(transcript: string, language: LanguageCode): string {
  const lower = transcript.toLowerCase();
  const preferKannada = hasKannadaScript(transcript) || language === "kn-IN";

  // 1. Check known Belagavi & Karnataka district names first (handles inflections cleanly)
  for (const known of KNOWN_PLACES) {
    if (known.patterns.some((p) => lower.includes(p.toLowerCase()))) {
      return preferKannada && hasKannadaScript(transcript) ? known.displayKn : known.displayEn;
    }
  }

  // 2. English origin / location phrases: "from X", "I live in X", "I am in X", "based in X"
  const englishPatterns = [
    /(?:i\s+live\s+in|i\s+am\s+in|i['’]m\s+in|based\s+in|from)\s+([A-Za-z][A-Za-z\s-]{1,32})/i,
  ];
  for (const re of englishPatterns) {
    const m = transcript.match(re);
    if (m?.[1]) {
      const words = m[1]
        .split(/[,.;!?]/)[0]
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      const kept: string[] = [];
      for (const word of words) {
        const lw = word.toLowerCase();
        if (
          [
            "and",
            "i",
            "we",
            "doing",
            "making",
            "make",
            "weaving",
            "working",
            "for",
            "with",
            "who",
            "my",
            "craft",
            "years",
            "year",
          ].includes(lw)
        ) {
          break;
        }
        kept.push(cleanToken(word));
        if (kept.length >= 2) break;
      }
      const result = kept.join(" ").trim();
      if (result) return result;
    }
  }

  // 3. Kannada origin / location patterns: "X ಇಂದ", "X ನಿಂದ", "X ನಲ್ಲಿ ವಾಸಿಸುತ್ತೇನೆ"
  const knSeparate = transcript.match(/([\u0C80-\u0CFF]{2,20})\s+(?:ಇಂದ|ನಿಂದ|ನಲ್ಲಿ\s+ವಾಸಿಸುತ್ತೇನೆ|ದಲ್ಲಿ\s+ವಾಸಿಸುತ್ತೇನೆ)/u);
  if (knSeparate?.[1]) {
    return cleanToken(knSeparate[1]);
  }

  const knAttached = transcript.match(/([\u0C80-\u0CFF]{2,24}(?:ನಿಂದ|ಯಿಂದ|ದಿಂದ|ಇಂದ))/u);
  if (knAttached?.[1]) {
    const stripped = stripKannadaOriginSuffix(knAttached[1]);
    if (stripped.length >= 2) return stripped;
  }

  return "";
}

function extractCraft(transcript: string): string {
  const lower = transcript.toLowerCase();
  for (const rule of CRAFT_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw.toLowerCase()))) {
      return rule.label;
    }
  }
  return "";
}

function extractExperience(transcript: string): number | undefined {
  const m = transcript.match(/(\d{1,2})\s*(?:year|years|yr|yrs|ವರ್ಷ)/i);
  if (!m?.[1]) return undefined;
  const num = Number(m[1]);
  return Number.isFinite(num) && num > 0 ? num : undefined;
}

/**
 * Rule-based voice onboarding parser supporting English and Kannada natural sentences.
 * Never returns hardcoded fallback values for place or craft — returns empty strings
 * when a field cannot be detected so the user can re-speak or edit manually.
 */
export function parseVoiceOnboarding(
  transcript: string,
  language: LanguageCode = "en-IN"
): ParsedOnboardingProfile {
  const rawTranscript = transcript.trim();
  if (!rawTranscript) {
    return { name: "", place: "", craft: "", rawTranscript: "" };
  }

  return {
    name: extractName(rawTranscript),
    place: extractPlace(rawTranscript, language),
    craft: extractCraft(rawTranscript),
    experience: extractExperience(rawTranscript),
    rawTranscript,
  };
}
