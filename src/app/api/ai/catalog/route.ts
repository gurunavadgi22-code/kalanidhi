import { NextResponse } from "next/server";
import { generateCatalogEntry } from "@/lib/ai/groq";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      transcript?: string;
      craftHint?: string;
      categoryHint?: string;
    };

    const transcript = (body.transcript || "").trim();
    if (!transcript) {
      return NextResponse.json({ error: "Voice transcript is required" }, { status: 400 });
    }

    const result = await generateCatalogEntry({
      transcript,
      craftHint: body.craftHint,
      categoryHint: body.categoryHint,
    });

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Catalog generation failed" },
      { status: 500 }
    );
  }
}
