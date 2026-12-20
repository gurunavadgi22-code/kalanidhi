import { NextResponse } from "next/server";
import type { LanguageCode } from "@/lib/types";
import { isSupportedLanguage } from "@/lib/i18n/translations";
import { synthesizeWithFallback } from "@/lib/speech/manager";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { text?: string; languageCode?: string };
    const text = (body.text || "").trim();
    const languageCode: LanguageCode = isSupportedLanguage(body.languageCode)
      ? body.languageCode
      : "kn-IN";

    if (!text) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    const result = await synthesizeWithFallback(text, languageCode);

    if (result.audioBlob) {
      const arrayBuffer = await result.audioBlob.arrayBuffer();
      return new NextResponse(arrayBuffer, {
        status: 200,
        headers: {
          "Content-Type": result.mimeType,
          "X-TTS-Provider": result.provider,
          "X-TTS-Language": languageCode,
          "X-TTS-Fallback": result.fallbackTriggered ? "true" : "false",
          "Cache-Control": "no-store",
        },
      });
    }

    if (result.fallbackTriggered) {
      console.warn(
        `[TTS Route] fallback -> language_code=${languageCode} provider=${result.provider} reason=${result.reason || "unknown"}`
      );
    }

    return NextResponse.json(
      {
        provider: result.provider,
        languageCode,
        fallbackTriggered: true,
        reason: result.reason,
      },
      {
        status: 200,
        headers: {
          "X-TTS-Provider": result.provider,
          "X-TTS-Language": languageCode,
          "X-TTS-Fallback": "true",
        },
      }
    );
  } catch (err) {
    return NextResponse.json(
      {
        provider: "browser-fallback",
        fallbackTriggered: true,
        reason: err instanceof Error ? err.message : "TTS error",
      },
      { status: 200 }
    );
  }
}
