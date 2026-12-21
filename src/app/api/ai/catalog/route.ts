import { NextResponse } from "next/server";
import { generateCatalogEntry } from "@/lib/ai/groq";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      transcript?: string;
      craftHint?: string;
      categoryHint?: string;
      materialCost?: number;
      labourHours?: number;
      hourlyWage?: number;
      packagingCost?: number;
      transportCost?: number;
      marginPercent?: number;
    };

    const transcript = (body.transcript || "").trim();
    if (!transcript) {
      return NextResponse.json({ error: "Voice transcript or description is required" }, { status: 400 });
    }

    const result = await generateCatalogEntry({
      transcript,
      craftHint: body.craftHint,
      categoryHint: body.categoryHint,
      materialCost: body.materialCost !== undefined ? Number(body.materialCost) : undefined,
      labourHours: body.labourHours !== undefined ? Number(body.labourHours) : undefined,
      hourlyWage: body.hourlyWage !== undefined ? Number(body.hourlyWage) : undefined,
      packagingCost: body.packagingCost !== undefined ? Number(body.packagingCost) : undefined,
      transportCost: body.transportCost !== undefined ? Number(body.transportCost) : undefined,
      marginPercent: body.marginPercent !== undefined ? Number(body.marginPercent) : undefined,
    });

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Catalog generation failed" },
      { status: 500 }
    );
  }
}
