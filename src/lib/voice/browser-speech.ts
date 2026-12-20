import type { LanguageCode } from "@/lib/types";

export interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

export interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  readonly [index: number]: SpeechRecognitionAlternativeLike;
}

export interface SpeechRecognitionEventLike {
  readonly resultIndex?: number;
  readonly results: ArrayLike<SpeechRecognitionResultLike>;
}

export interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort?(): void;
}

export type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export function getBrowserSpeechRecognition(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

/**
 * Picks the best MediaRecorder audio MIME type supported by the current browser.
 */
export function getSupportedAudioMimeType(): string {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") return "";
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
    "audio/ogg",
  ];
  for (const mime of candidates) {
    if (typeof MediaRecorder.isTypeSupported === "function" && MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return "";
}

/**
 * Normalizes Web Speech confidence values.
 * Several Chromium builds return `0` even for accurate results; treat `0` as unknown-good (0.8).
 */
export function normalizeSpeechConfidence(raw?: number): number {
  if (typeof raw !== "number" || Number.isNaN(raw) || raw <= 0) return 0.8;
  return Math.min(1, raw);
}

/**
 * Lightweight Unicode script detector used to spot spoken language mismatches
 * (e.g., speaking Kannada while English is selected, or Devanagari while Kannada is selected).
 */
export function detectSpokenScript(text: string): "kn" | "deva" | "latin" | "unknown" {
  const knCount = (text.match(/[\u0C80-\u0CFF]/g) || []).length;
  const devaCount = (text.match(/[\u0900-\u097F]/g) || []).length;
  const latinCount = (text.match(/[A-Za-z]/g) || []).length;

  if (knCount >= 2 && knCount >= devaCount && knCount >= latinCount) return "kn";
  if (devaCount >= 2 && devaCount >= knCount && devaCount >= latinCount) return "deva";
  if (latinCount >= 2) return "latin";
  return "unknown";
}

export function isScriptMismatch(text: string, selectedLang: LanguageCode): boolean {
  const script = detectSpokenScript(text);
  if (script === "unknown") return false;
  if (selectedLang === "kn-IN" && script === "deva") return true;
  if (selectedLang === "en-IN" && (script === "kn" || script === "deva")) return true;
  if ((selectedLang === "hi-IN" || selectedLang === "mr-IN") && script === "kn") return true;
  return false;
}

/**
 * Maps browser SpeechRecognition error codes into clear, actionable messages in kn-IN, hi-IN, mr-IN, en-IN.
 */
export function getSpeechErrorMessage(errorCode: string, lang: LanguageCode): string {
  const msgs: Record<LanguageCode, Record<string, string>> = {
    "kn-IN": {
      "insecure-origin":
        "ಅಸುರಕ್ಷಿತ HTTP ವಿಳಾಸದಲ್ಲಿ ಮೈಕ್ರೊಫೋನ್ ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು http://localhost:3000 ಅಥವಾ HTTPS ಬಳಸಿ.",
      "not-allowed":
        "ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ಬ್ರೌಸರ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಮೈಕ್ ಅನುಮತಿಸಿ.",
      "audio-capture": "ಮೈಕ್ರೊಫೋನ್ ಕಂಡುಬಂದಿಲ್ಲ. ಮೈಕ್ ಸಂಪರ್ಕಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
      "no-speech": "ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ. ಮೈಕ್ ಹತ್ತಿರ ಮತ್ತೆ ಮಾತನಾಡಿ.",
      network:
        "ಬ್ರೌಸರ್ ಧ್ವನಿ ಸೇವೆ ತಲುಪಲಾಗಲಿಲ್ಲ (Brave/ಆಫ್‌ಲೈನ್). ದಯವಿಟ್ಟು Chrome ಅಥವಾ Edge ಬಳಸಿ.",
      "server-stt-empty":
        "ಧ್ವನಿಯನ್ನು ಪಠ್ಯವಾಗಿ ಬದಲಾಯಿಸಲಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು Chrome/Edge ಬಳಸಿ ಅಥವಾ ಕೆಳಗೆ ತಿದ್ದುಪಡಿ ಮಾಡಿ.",
      unsupported: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ನೇರ ಧ್ವನಿ ಟೈಪಿಂಗ್ ಲಭ್ಯವಿಲ್ಲ. Chrome ಅಥವಾ Edge ಬಳಸಿ.",
      default: "ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆಯಲ್ಲಿ ತೊಂದರೆಯಾಯಿತು. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    },
    "hi-IN": {
      "insecure-origin":
        "असुरक्षित HTTP पते पर माइक्रोफ़ोन ब्लॉक है। कृपया http://localhost:3000 या HTTPS खोलें।",
      "not-allowed":
        "माइक्रोफ़ोन अनुमति ब्लॉक है। कृपया ब्राउज़र सेटिंग में माइक्रोफ़ोन चालू करें।",
      "audio-capture": "माइक्रोफ़ोन नहीं मिला। कृपया माइक जोड़कर फिर से कोशिश करें।",
      "no-speech": "आवाज़ सुनाई नहीं दी। कृपया माइक के पास फिर से बोलें।",
      network:
        "ब्राउज़र वॉइस सेवा उपलब्ध नहीं है (Brave/ऑफ़लाइन)। कृपया Chrome या Edge उपयोग करें।",
      "server-stt-empty":
        "आवाज़ को टेक्स्ट में नहीं बदला जा सका। कृपया Chrome/Edge उपयोग करें या नीचे लिखें।",
      unsupported: "इस ब्राउज़र में वॉइस टाइपिंग उपलब्ध नहीं है। कृपया Chrome या Edge उपयोग करें।",
      default: "वॉइस पहचानने में समस्या हुई। कृपया फिर से कोशिश करें।",
    },
    "mr-IN": {
      "insecure-origin":
        "असुरक्षित HTTP पत्त्यावर मायक्रोफोन ब्लॉक आहे. कृपया http://localhost:3000 किंवा HTTPS वापरा.",
      "not-allowed":
        "मायक्रोफोन परवानगी नाकारली आहे. कृपया ब्राउझर सेटिंगमध्ये माईक सुरू करा.",
      "audio-capture": "मायक्रोफोन आढळला नाही. कृपया माईक जोडून पुन्हा प्रयत्न करा.",
      "no-speech": "आवाज ऐकू आला नाही. कृपया माईकजवळ पुन्हा बोला.",
      network:
        "ब्राउझर व्हॉइस सेवा उपलब्ध नाही (Brave/ऑफलाइन). कृपया Chrome किंवा Edge वापरा.",
      "server-stt-empty":
        "आवाजाचे मजकुरात रूपांतर झाले नाही. कृपया Chrome/Edge वापरा किंवा खाली लिहा.",
      unsupported: "या ब्राउझरमध्ये व्हॉइस टायपिंग उपलब्ध नाही. कृपया Chrome किंवा Edge वापरा.",
      default: "आवाज ओळखताना अडचण आली. कृपया पुन्हा प्रयत्न करा.",
    },
    "en-IN": {
      "insecure-origin":
        "Microphone is blocked on non-HTTPS addresses (like a LAN IP). Open http://localhost:3000 on this PC or use HTTPS.",
      "not-allowed":
        "Microphone permission blocked. Please allow microphone access in your browser.",
      "audio-capture": "No microphone detected. Check your microphone and try again.",
      "no-speech": "No speech heard. Please speak closer to the mic and try again.",
      network:
        "Browser speech service unreachable (common in Brave or offline). Try Chrome or Edge, or enable server speech.",
      "server-stt-empty":
        "Could not transcribe audio. Try Chrome/Edge for live voice typing, or edit the text below.",
      unsupported:
        "Live voice typing is unavailable in this browser. Please use Chrome or Edge.",
      default: "Voice input failed. Please try again.",
    },
  };

  const table = msgs[lang] || msgs["en-IN"];
  if (errorCode === "service-not-allowed") return table["not-allowed"];
  return table[errorCode] || table.default;
}

function getVoicesReady(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resolve([]);
      return;
    }
    const existing = window.speechSynthesis.getVoices();
    if (existing.length > 0) {
      resolve(existing);
      return;
    }
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve(window.speechSynthesis.getVoices());
    };
    window.speechSynthesis.addEventListener("voiceschanged", finish, { once: true });
    setTimeout(finish, 400);
  });
}

/**
 * Speaks text using the browser's speechSynthesis with strict locale matching.
 * Never speaks Kannada/Hindi/Marathi text in an English voice (and never speaks English text
 * in a non-English voice). Returns cleanly without throwing when no matching voice is installed.
 */
export async function speakWithBrowserTTS(text: string, lang: LanguageCode): Promise<void> {
  if (typeof window === "undefined" || !("speechSynthesis" in window) || !text.trim()) {
    return;
  }

  try {
    const voices = await getVoicesReady();
    const targetPrefix = lang.slice(0, 2).toLowerCase();

    const exact = voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase());
    const prefixMatch = voices.find((v) => v.lang.toLowerCase().startsWith(`${targetPrefix}-`) || v.lang.toLowerCase() === targetPrefix);
    const chosenVoice = exact || prefixMatch;

    // Never fall back to an English voice for non-English scripts (or vice versa)
    const textScript = detectSpokenScript(text);
    if (!chosenVoice) {
      if (targetPrefix !== "en" && textScript !== "latin") {
        // No matching Indic voice installed in this browser; skip garbled English readout
        return;
      }
      if (targetPrefix === "en" && textScript !== "latin" && textScript !== "unknown") {
        return;
      }
    }

    await new Promise<void>((resolve) => {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.94;
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      if (chosenVoice) utterance.voice = chosenVoice;

      window.speechSynthesis.speak(utterance);
      // Safety resolve in case browser fails to fire onend
      setTimeout(resolve, Math.min(12000, Math.max(2500, text.length * 90)));
    });
  } catch {
    // Gracefully stay silent rather than breaking UI flow
  }
}
