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

const BULBUL_V3_SPEAKERS = new Set(["shubh", "ratan", "neha", "ishita"]);

const DEFAULT_V3_SPEAKER_BY_LANG: Record<LanguageCode, string> = {
  "kn-IN": "neha",
  "hi-IN": "shubh",
  "mr-IN": "ratan",
  "en-IN": "ishita",
};

const SCRIPT_REGEX: Record<LanguageCode, RegExp | null> = {
  "kn-IN": /[\u0C80-\u0CFF]/,
  "hi-IN": /[\u0900-\u097F]/,
  "mr-IN": /[\u0900-\u097F]/,
  "en-IN": null,
};

const PHRASE_SCRIPT_FALLBACK: Record<Exclude<LanguageCode, "en-IN">, Array<[RegExp, string]>> = {
  "kn-IN": [
    [/switched to kannada/i, "ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ."],
    [/opening marketplace/i, "ಮಾರುಕಟ್ಟೆ ತೆರೆಯುತ್ತಿದ್ದೇನೆ."],
    [/opening sell/i, "ಉತ್ಪನ್ನ ಸೇರಿಸುವ ಪುಟ ತೆರೆಯುತ್ತಿದ್ದೇನೆ."],
    [/welcome/i, "ಕಲಾಸೇತುಗೆ ಸ್ವಾಗತ."],
  ],
  "hi-IN": [
    [/switched to hindi/i, "हिंदी भाषा चुनी गई है।"],
    [/opening marketplace/i, "बाज़ार खोल रहा हूँ।"],
    [/opening sell/i, "उत्पाद जोड़ने का पेज खोल रहा हूँ।"],
    [/welcome/i, "कलासेतु में आपका स्वागत है।"],
  ],
  "mr-IN": [
    [/switched to marathi/i, "मराठी भाषा निवडली आहे."],
    [/opening marketplace/i, "बाजारपेठ उघडत आहे."],
    [/opening sell/i, "वस्तू जोडण्याचे पान उघडत आहे."],
    [/welcome/i, "कलासेतूमध्ये आपले स्वागत आहे."],
  ],
};

function resolveBulbulModelAndSpeaker(
  languageCode: LanguageCode,
  model = "bulbul:v3",
  requestedSpeaker?: string
): { model: "bulbul:v3" | "bulbul:v4-flash"; speaker: string } {
  if (model === "bulbul:v4-flash") {
    const isV4Persona = Boolean(requestedSpeaker && requestedSpeaker.includes("_"));
    const speaker = isV4Persona ? requestedSpeaker! : "simran_en_customer";
    return { model: "bulbul:v4-flash", speaker };
  }

  // Default strictly to bulbul:v3 with a verified v3 speaker name (never mix v3 with v4 persona IDs)
  const speaker =
    requestedSpeaker && BULBUL_V3_SPEAKERS.has(requestedSpeaker.toLowerCase())
      ? requestedSpeaker.toLowerCase()
      : DEFAULT_V3_SPEAKER_BY_LANG[languageCode];

  return { model: "bulbul:v3", speaker };
}

/**
 * Ensures text sent to Sarvam Bulbul matches the target language's native script:
 * - kn-IN -> Kannada script (ಕನ್ನಡ)
 * - hi-IN / mr-IN -> Devanagari script
 * If Romanised/English text is passed for an Indic target language, translates via Sarvam /translate
 * (falling back to common phrase mapping if translation is unavailable).
 */
async function ensureTargetScript(
  text: string,
  languageCode: LanguageCode,
  apiKey: string
): Promise<string> {
  if (languageCode === "en-IN") return text;
  const requiredScript = SCRIPT_REGEX[languageCode];
  if (!requiredScript || requiredScript.test(text)) {
    return text;
  }

  try {
    const res = await fetch("https://api.sarvam.ai/translate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": apiKey,
      },
      body: JSON.stringify({
        input: text.slice(0, 1000),
        source_language_code: "en-IN",
        target_language_code: languageCode,
        model: "mayura:v1",
      }),
    });

    if (res.ok) {
      const data = (await res.json()) as { translated_text?: string };
      const translated = (data.translated_text || "").trim();
      if (translated && requiredScript.test(translated)) {
        console.info(
          `[SarvamTTS] translated Roman/EN text to ${languageCode} script (${translated.length} chars)`
        );
        return translated;
      }
    } else {
      const errBody = await res.text().catch(() => "");
      console.warn(
        `[SarvamTTS] script translate skipped (HTTP ${res.status}): ${errBody.slice(0, 200)}`
      );
    }
  } catch (err) {
    console.warn("[SarvamTTS] script translate error:", err instanceof Error ? err.message : err);
  }

  for (const [pattern, nativeText] of PHRASE_SCRIPT_FALLBACK[languageCode]) {
    if (pattern.test(text)) return nativeText;
  }

  return text;
}

/**
 * Primary multilingual Text-to-Speech via Sarvam AI Bulbul v3.
 * Supports kn-IN, hi-IN, mr-IN, and en-IN with matched model+speaker pairs.
 * Keeps API key strictly server-side.
 */
export class SarvamTTSProvider implements TTSProvider {
  readonly name = "sarvam";

  async synthesize(text: string, languageCode: LanguageCode): Promise<TTSResult> {
    const { sarvamApiKey } = getServerEnv();
    if (!sarvamApiKey) {
      throw new ProviderQuotaError(402, "SARVAM_API_KEY not configured; falling back to open-source TTS.");
    }

    const { model, speaker } = resolveBulbulModelAndSpeaker(languageCode, "bulbul:v3");
    const preparedText = await ensureTargetScript(text.trim(), languageCode, sarvamApiKey);

    console.info(
      `[SarvamTTS] request -> model=${model} speaker=${speaker} language_code=${languageCode} textLen=${preparedText.length}`
    );

    const res = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": sarvamApiKey,
      },
      body: JSON.stringify({
        text: preparedText.slice(0, 2000),
        language_code: languageCode,
        model,
        speaker,
        pace: 0.96,
        output_audio_codec: "wav",
      }),
    });

    if (!res.ok) {
      const errorBody = await res.text().catch(() => "");
      console.error(
        `[SarvamTTS] error -> status=${res.status} model=${model} speaker=${speaker} language_code=${languageCode} body=${errorBody}`
      );
      if (res.status === 402 || res.status === 429) {
        throw new ProviderQuotaError(res.status, `Sarvam TTS returned HTTP ${res.status}`);
      }
      throw new Error(`Sarvam TTS failed with HTTP ${res.status}: ${errorBody}`);
    }

    console.info(
      `[SarvamTTS] response -> status=${res.status} model=${model} speaker=${speaker} language_code=${languageCode}`
    );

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
