import { getServerEnv } from "@/lib/env";
import type { LanguageCode } from "@/lib/types";
import { ProviderQuotaError, type STTProvider, type STTResult, type TTSProvider, type TTSResult } from "@/lib/speech/types";

/**
 * Primary Kannada & English Speech-to-Text via Sarvam AI Saarika (batch STT).
 * Keeps API key strictly server-side.
 */
export class SarvamSTTProvider implements STTProvider {
  readonly name = "sarvam";

  async transcribe(audioBlob: Blob, languageCode: LanguageCode): Promise<STTResult> {
    const { sarvamApiKey } = getServerEnv();
    if (!sarvamApiKey) {
      throw new ProviderQuotaError(402, "SARVAM_API_KEY not configured; falling back to open-source STT.");
    }

    const ext = audioBlob.type.includes("mp4")
      ? "mp4"
      : audioBlob.type.includes("ogg")
        ? "ogg"
        : audioBlob.type.includes("wav")
          ? "wav"
          : "webm";

    const formData = new FormData();
    formData.append("file", audioBlob, `audio.${ext}`);
    formData.append("model", "saarika:v2");
    formData.append("language_code", languageCode);

    const res = await fetch("https://api.sarvam.ai/speech-to-text", {
      method: "POST",
      headers: {
        "api-subscription-key": sarvamApiKey,
      },
      body: formData,
    });

    if (res.status === 402 || res.status === 429) {
      throw new ProviderQuotaError(res.status, `Sarvam STT returned HTTP ${res.status}`);
    }

    if (!res.ok) {
      throw new Error(`Sarvam STT failed with HTTP ${res.status}`);
    }

    const data = (await res.json()) as { transcript?: string; language_probability?: number };
    const text = (data.transcript || "").trim();
    const confidence = typeof data.language_probability === "number" ? data.language_probability : text ? 0.86 : 0.2;

    return {
      text,
      confidence,
      provider: "sarvam",
    };
  }
}

/**
 * Primary Kannada & English Text-to-Speech via Sarvam AI Bulbul.
 * Keeps API key strictly server-side.
 */
export class SarvamTTSProvider implements TTSProvider {
  readonly name = "sarvam";

  async synthesize(text: string, languageCode: LanguageCode): Promise<TTSResult> {
    const { sarvamApiKey } = getServerEnv();
    if (!sarvamApiKey) {
      throw new ProviderQuotaError(402, "SARVAM_API_KEY not configured; falling back to open-source TTS.");
    }

    const res = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": sarvamApiKey,
      },
      body: JSON.stringify({
        inputs: [text.slice(0, 500)],
        target_language_code: languageCode,
        speaker: "meera",
        model: "bulbul:v1",
        pace: 0.96,
      }),
    });

    if (res.status === 402 || res.status === 429) {
      throw new ProviderQuotaError(res.status, `Sarvam TTS returned HTTP ${res.status}`);
    }

    if (!res.ok) {
      throw new Error(`Sarvam TTS failed with HTTP ${res.status}`);
    }

    const data = (await res.json()) as { audios?: string[] };
    const b64 = data.audios?.[0];
    if (!b64) {
      throw new Error("Sarvam TTS returned empty audio payload.");
    }

    const bytes = Buffer.from(b64, "base64");
    const audioBlob = new Blob([bytes], { type: "audio/wav" });

    return {
      audioBlob,
      mimeType: "audio/wav",
      provider: "sarvam",
    };
  }
}
