import { NextResponse } from "next/server";
import { createArtisan, listArtisans } from "@/lib/data/store";
import type { LanguageCode } from "@/lib/types";

export async function GET() {
  const artisans = await listArtisans();
  return NextResponse.json({ artisans });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      phone?: string;
      place?: string;
      craft?: string;
      skills?: string;
      experience?: number;
      language_pref?: LanguageCode;
      profile_photo_url?: string;
    };

    const name = (body.name || "").trim();
    const phone = (body.phone || "").replace(/\D/g, "");
    if (!name || phone.length < 10) {
      return NextResponse.json({ error: "Name and valid 10-digit phone are required." }, { status: 400 });
    }

    const artisan = await createArtisan({
      name,
      phone: phone.slice(-10),
      place: (body.place || "Belagavi, Karnataka").trim(),
      craft: (body.craft || "Handloom & Craft").trim(),
      skills: (body.skills || "Traditional handcrafted work").trim(),
      experience: Math.max(1, Number(body.experience) || 5),
      language_pref: body.language_pref === "en-IN" ? "en-IN" : "kn-IN",
      profile_photo_url: body.profile_photo_url || "/images/crafts/artisan-laxmi.svg",
    });

    return NextResponse.json({ artisan }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create artisan profile" },
      { status: 500 }
    );
  }
}
