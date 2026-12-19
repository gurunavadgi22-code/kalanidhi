import type { LanguageCode } from "@/lib/types";
import { WhisperKannadaFallbackProvider, SvaraTTSFallbackProvider } from "@/lib/speech/fallback";
import { SarvamSTTProvider, SarvamTTSProvider } from "@/lib/speech/sarvam";
import { ProviderQuotaError, type STTResult, type TTSResult } from "@/lib/speech/types";

const primarySTT = new SarvamSTTProvider();
const fallbackSTT = new WhisperKannadaFallbackProvider();

const primaryTTS = new SarvamTTSProvider();
const fallbackTTS = new SvaraTTSFallbackProvider();

/**
 * Transcribes audio via Sarvam Saarika first.
 * Automatically falls back to open-source Whisper-Kannada on HTTP 402 (credits exhausted) or 429 (rate limited).
 */
export async function transcribeWithFallback(
  audioBlob: Blob,
  languageCode: LanguageCode
): Promise<STTResult> {
  try {
    return await primarySTT.transcribe(audioBlob, languageCode);
  } catch (err) {
    if (err instanceof ProviderQuotaError || err instanceof Error) {
      const result = await fallbackSTT.transcribe(audioBlob, languageCode);
      return {
        ...result,
        fallbackTriggered: true,
        reason: err.message,
      };
    }
    throw err;
  }
}

/**
 * Synthesizes speech via Sarvam Bulbul first.
 * Automatically falls back to open-source Svara-TTS v1 (and then browser speechSynthesis) on HTTP 402 or 429.
 */
export async function synthesizeWithFallback(
  text: string,
  languageCode: LanguageCode
): Promise<TTSResult> {
  try {
    return await primaryTTS.synthesize(text, languageCode);
  } catch (err) {
    if (err instanceof ProviderQuotaError || err instanceof Error) {
      const result = await fallbackTTS.synthesize(text, languageCode);
      return {
        ...result,
        fallbackTriggered: true,
        reason: err.message,
      };
    }
    throw err;
  }
}
