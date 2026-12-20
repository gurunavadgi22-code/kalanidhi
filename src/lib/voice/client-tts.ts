import type { LanguageCode } from "@/lib/types";
import { speakWithBrowserTTS } from "@/lib/voice/browser-speech";

let activeAudio: HTMLAudioElement | null = null;

/**
 * Plays synthesized speech via our server-side TTS endpoint (Sarvam Bulbul -> 402/429 -> Svara-TTS).
 * If the server signals `browser-fallback` (or offline), seamlessly uses the device's speechSynthesis.
 */
export async function playSpeech(text: string, lang: LanguageCode): Promise<"sarvam" | "svara-tts-fallback" | "browser-fallback"> {
  if (!text.trim()) return "browser-fallback";

  if (activeAudio) {
    activeAudio.pause();
    activeAudio = null;
  }

  try {
    const safeLang: LanguageCode =
      lang === "kn-IN" || lang === "hi-IN" || lang === "mr-IN" || lang === "en-IN"
        ? lang
        : "kn-IN";

    const res = await fetch("/api/speech/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, languageCode: safeLang }),
    });

    const contentType = res.headers.get("content-type") || "";
    const provider = (res.headers.get("x-tts-provider") || "browser-fallback") as
      | "sarvam"
      | "svara-tts-fallback"
      | "browser-fallback";

    if (res.ok && contentType.startsWith("audio/")) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      await new Promise<void>((resolve) => {
        const audio = new Audio(url);
        activeAudio = audio;
        audio.onended = () => {
          URL.revokeObjectURL(url);
          activeAudio = null;
          resolve();
        };
        audio.onerror = () => {
          URL.revokeObjectURL(url);
          activeAudio = null;
          resolve();
        };
        audio.play().catch(() => resolve());
      });
      return provider;
    }
  } catch {
    // Gracefully fall back to browser speechSynthesis
  }

  await speakWithBrowserTTS(text, lang);
  return "browser-fallback";
}
