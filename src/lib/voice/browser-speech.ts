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
 * Maps browser SpeechRecognition error codes into clear, actionable Kannada/English messages.
 */
export function getSpeechErrorMessage(errorCode: string, lang: LanguageCode): string {
  const isKn = lang === "kn-IN";
  switch (errorCode) {
    case "insecure-origin":
      return isKn
        ? "ಅಸುರಕ್ಷಿತ HTTP ವಿಳಾಸದಲ್ಲಿ ಮೈಕ್ರೊಫೋನ್ ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು http://localhost:3000 ಅಥವಾ HTTPS ಬಳಸಿ."
        : "Microphone is blocked on non-HTTPS addresses (like a LAN IP). Open http://localhost:3000 on this PC or use HTTPS.";
    case "not-allowed":
    case "service-not-allowed":
      return isKn
        ? "ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ಬ್ರೌಸರ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಮೈಕ್ ಅನುಮತಿಸಿ."
        : "Microphone permission blocked. Please allow microphone access in your browser.";
    case "audio-capture":
      return isKn
        ? "ಮೈಕ್ರೊಫೋನ್ ಕಂಡುಬಂದಿಲ್ಲ. ಮೈಕ್ ಸಂಪರ್ಕಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
        : "No microphone detected. Check your microphone and try again.";
    case "no-speech":
      return isKn
        ? "ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ. ಮೈಕ್ ಹತ್ತಿರ ಮತ್ತೆ ಮಾತನಾಡಿ."
        : "No speech heard. Please speak closer to the mic and try again.";
    case "network":
      return isKn
        ? "ಬ್ರೌಸರ್ ಧ್ವನಿ ಸೇವೆ ತಲುಪಲಾಗಲಿಲ್ಲ (Brave/ಆಫ್‌ಲೈನ್). ದಯವಿಟ್ಟು Chrome ಅಥವಾ Edge ಬಳಸಿ."
        : "Browser speech service unreachable (common in Brave or offline). Try Chrome or Edge, or enable server speech.";
    case "server-stt-empty":
      return isKn
        ? "ಧ್ವನಿಯನ್ನು ಪಠ್ಯವಾಗಿ ಬದಲಾಯಿಸಲಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು Chrome/Edge ಬಳಸಿ ಅಥವಾ ಕೆಳಗೆ ತಿದ್ದುಪಡಿ ಮಾಡಿ."
        : "Could not transcribe audio. Try Chrome/Edge for live voice typing, or edit the text below.";
    case "unsupported":
      return isKn
        ? "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ನೇರ ಧ್ವನಿ ಟೈಪಿಂಗ್ ಲಭ್ಯವಿಲ್ಲ. Chrome ಅಥವಾ Edge ಬಳಸಿ."
        : "Live voice typing is unavailable in this browser. Please use Chrome or Edge.";
    default:
      return isKn
        ? "ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆಯಲ್ಲಿ ತೊಂದರೆಯಾಯಿತು. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
        : "Voice input failed. Please try again.";
  }
}

export function speakWithBrowserTTS(text: string, lang: LanguageCode): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resolve();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.94;
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();

      const voices = window.speechSynthesis.getVoices();
      const exact = voices.find((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
      if (exact) utterance.voice = exact;

      window.speechSynthesis.speak(utterance);
      // Safety resolve in case browser fails to fire onend
      setTimeout(resolve, Math.min(12000, Math.max(2500, text.length * 90)));
    } catch {
      resolve();
    }
  });
}
