import { NextResponse } from "next/server";
import { recognizeCraftFromImage } from "@/lib/ai/gemini";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      imageDataUrl?: string;
      mimeType?: string;
      fileName?: string;
    };

    const dataUrl = body.imageDataUrl || "";
    const base64Data = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;

    const result = await recognizeCraftFromImage({
      base64Data,
      mimeType: body.mimeType || "image/jpeg",
      fileNameHint: body.fileName,
    });

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Recognition failed" },
      { status: 500 }
    );
  }
}
