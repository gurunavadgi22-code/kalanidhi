import { NextResponse } from "next/server";
import { listCategories } from "@/lib/data/store";

export async function GET() {
  const categories = await listCategories();
  return NextResponse.json({ categories });
}
