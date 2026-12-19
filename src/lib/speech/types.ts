import type { LanguageCode } from "@/lib/types";

export interface STTResult {
  text: string;
  confidence: number;
  provider: "sarvam" | "whisper-kn-fallback" | "demo-fallback";
  fallbackTriggered?: boolean;
  reason?: string;
}

export interface TTSResult {
  audioBlob: Blob | null;
  mimeType: string;
  provider: "sarvam" | "svara-tts-fallback" | "browser-fallback";
  fallbackTriggered?: boolean;
  reason?: string;
}

export interface STTProvider {
  readonly name: string;
  transcribe(audioBlob: Blob, languageCode: LanguageCode): Promise<STTResult>;
}

export interface TTSProvider {
  readonly name: string;
  synthesize(text: string, languageCode: LanguageCode): Promise<TTSResult>;
}

/**
 * Thrown when an upstream provider returns HTTP 402 (credits exhausted) or 429 (rate limited),
 * signaling the voice pipeline manager to automatically switch to the open-source fallback.
 */
export class ProviderQuotaError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string
  ) {
    super(message);
    this.name = "ProviderQuotaError";
  }
}
