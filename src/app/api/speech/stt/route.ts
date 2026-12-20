import { NextResponse } from "next/server";
import type { LanguageCode } from "@/lib/types";
import { isSupportedLanguage } from "@/lib/i18n/translations";
import { transcribeWithFallback } from "@/lib/speech/manager";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const audio = formData.get("audio");
    const rawLang = String(formData.get("languageCode") || "kn-IN");
    const languageCode: LanguageCode = isSupportedLanguage(rawLang) ? rawLang : "kn-IN";

    if (!(audio instanceof Blob) || audio.size === 0) {
      return NextResponse.json({ error: "Missing audio blob" }, { status: 400 });
    }

    const result = await transcribeWithFallback(audio, languageCode);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        text: "",
        confidence: 0,
        provider: "demo-fallback",
        fallbackTriggered: true,
        reason: err instanceof Error ? err.message : "STT error",
      },
      { status: 200 }
    );
  }
}
