import { NextResponse } from "next/server";
import { getArtisanById } from "@/lib/data/store";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const result = await getArtisanById(id);
  if (!result.artisan) {
    return NextResponse.json({ error: "Artisan not found" }, { status: 404 });
  }
  return NextResponse.json(result);
}
