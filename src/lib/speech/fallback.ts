import { getServerEnv } from "@/lib/env";
import type { LanguageCode } from "@/lib/types";
import type { STTProvider, STTResult, TTSProvider, TTSResult } from "@/lib/speech/types";

const WHISPER_KN_MODEL = "adalat-ai/whisper-small-kn-curated-reverse-mft-1-1-1";
const SVARA_TTS_MODEL = "kenpath/svara-tts-v1";

/**
 * Always-free open-source Kannada STT fallback.
 * Uses Hugging Face Inference endpoint for `adalat-ai/whisper-small-kn-curated-reverse-mft-1-1-1`
 * when HF_API_TOKEN or WHISPER_KN_ENDPOINT is configured; otherwise returns a low-confidence signal
 * so the UI surfaces the transcript correction box or Web Speech fallback seamlessly.
 */
export class WhisperKannadaFallbackProvider implements STTProvider {
  readonly name = "whisper-kn-fallback";

  async transcribe(audioBlob: Blob, languageCode: LanguageCode): Promise<STTResult> {
    const { hfApiToken, whisperKnEndpoint } = getServerEnv();
    const endpoint =
      whisperKnEndpoint || `https://api-inference.huggingface.co/models/${WHISPER_KN_MODEL}`;

    if (hfApiToken || whisperKnEndpoint) {
      const headers: Record<string, string> = {
        "Content-Type": audioBlob.type || "audio/webm",
      };
      if (hfApiToken) headers.Authorization = `Bearer ${hfApiToken}`;

      const audioBuffer = Buffer.from(await audioBlob.arrayBuffer());
      const res = await fetch(endpoint, {
        method: "POST",
        headers,
        body: audioBuffer,
      });

      if (res.ok) {
        const data = (await res.json()) as { text?: string };
        const text = (data.text || "").trim();
        return {
          text,
          confidence: text ? 0.72 : 0.25,
          provider: "whisper-kn-fallback",
          fallbackTriggered: true,
        };
      }
    }

    return {
      text:
        languageCode === "kn-IN"
          ? ""
          : "",
      confidence: 0.15,
      provider: "demo-fallback",
      fallbackTriggered: true,
      reason:
        "Sarvam credits/key unavailable and HF_API_TOKEN not set. Use browser speech or edit transcript manually.",
    };
  }
}

/**
 * Always-free open-source TTS fallback.
 * Targets Svara-TTS v1 (Apache-2.0, 19 Indian languages incl. Kannada; Ninada CC-BY-4.0 alternative).
 * When no remote HF/self-hosted endpoint is set, returns `audioBlob: null` with provider `browser-fallback`
 * so the client speaks using the device's built-in speechSynthesis engine.
 */
export class SvaraTTSFallbackProvider implements TTSProvider {
  readonly name = "svara-tts-fallback";

  async synthesize(text: string, languageCode: LanguageCode): Promise<TTSResult> {
    const { hfApiToken, svaraTtsEndpoint } = getServerEnv();
    const endpoint =
      svaraTtsEndpoint || `https://api-inference.huggingface.co/models/${SVARA_TTS_MODEL}`;

    if (hfApiToken || svaraTtsEndpoint) {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (hfApiToken) headers.Authorization = `Bearer ${hfApiToken}`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify({
          inputs: text.slice(0, 400),
          parameters: { language: languageCode === "kn-IN" ? "kn" : "en" },
        }),
      });

      if (res.ok) {
        const contentType = res.headers.get("content-type") || "audio/wav";
        const buf = await res.arrayBuffer();
        return {
          audioBlob: new Blob([buf], { type: contentType }),
          mimeType: contentType,
          provider: "svara-tts-fallback",
          fallbackTriggered: true,
        };
      }
    }

    return {
      audioBlob: null,
      mimeType: "application/json",
      provider: "browser-fallback",
      fallbackTriggered: true,
      reason: "Using browser speechSynthesis fallback (no Sarvam/HF TTS credentials configured).",
    };
  }
}
