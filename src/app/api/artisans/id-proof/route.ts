import { NextResponse } from "next/server";
import { canAccessArtisanRecord, resolveActor } from "@/lib/authz";
import {
  createArtisan,
  findArtisanByPhoneOrName,
  updateArtisanIdProof,
} from "@/lib/data/store";
import { getSupabaseServerClient } from "@/lib/data/supabase";
import { normalizeIndianPhone } from "@/lib/validation";

const PRIVATE_BUCKET = "product-documents";
const STORAGE_PREFIX = `supabase-storage://${PRIVATE_BUCKET}/`;

async function resolveOrFindArtisan(actor: Awaited<ReturnType<typeof resolveActor>>) {
  // 1) Try legacy artisan ID already linked via artisan_profiles
  const supabase = getSupabaseServerClient();
  const ownedLegacyIds = [...actor.artisanIds].filter(
    (id) => !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  );
  if (supabase && ownedLegacyIds.length > 0) {
    const { data } = await supabase
      .from("artisans")
      .select("*")
      .eq("id", ownedLegacyIds[0])
      .maybeSingle();
    if (data) return data as Awaited<ReturnType<typeof findArtisanByPhoneOrName>>;
  }

  // 2) Fallback match by verified session phone or name — fetch raw id_proof_url server-side (never returned in JSON!)
  const matched = await findArtisanByPhoneOrName(actor.userPhone || "", actor.session?.full_name);
  if (matched && supabase) {
    const { data: rawRow } = await supabase
      .from("artisans")
      .select("*")
      .eq("id", matched.id)
      .maybeSingle();
    if (rawRow) return rawRow as typeof matched;
  }
  return matched;
}

/**
 * Returns the logged-in artisan's verification status (never returns raw ID proof publicly).
 */
export async function GET() {
  const actor = await resolveActor();
  if (!actor.session && !actor.isAdmin) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const artisan = await resolveOrFindArtisan(actor);
  if (!artisan) {
    return NextResponse.json({
      artisan: null,
      verification_status: "not_submitted",
      has_id_proof: false,
    });
  }

  const hasIdProof = Boolean(artisan.id_proof_url);
  const rawStatus = artisan.verification_status;
  const effectiveStatus = !hasIdProof && rawStatus !== "approved" && rawStatus !== "rejected"
    ? "not_submitted"
    : rawStatus || (hasIdProof ? "pending" : "not_submitted");

  return NextResponse.json({
    artisan: {
      id: artisan.id,
      name: artisan.name,
      verification_status: effectiveStatus,
      verification_note: artisan.verification_note || null,
      has_id_proof: hasIdProof,
    },
    verification_status: effectiveStatus,
    has_id_proof: hasIdProof,
  });
}

export async function POST(req: Request) {
  try {
    const actor = await resolveActor();
    if (!actor.session && !actor.isAdmin) {
      return NextResponse.json(
        { error: "Please log in as an artisan to upload identity proof." },
        { status: 401 }
      );
    }

    const body = (await req.json().catch(() => ({}))) as {
      artisan_id?: string;
      id_proof_url?: string;
    };

    const rawUrl = (body.id_proof_url || "").trim();
    if (!rawUrl || (!rawUrl.startsWith("data:image/") && !rawUrl.startsWith("https://"))) {
      return NextResponse.json(
        { error: "Please choose a valid image file (Aadhaar / PAN / Voter ID)." },
        { status: 400 }
      );
    }
    if (rawUrl.length > 2_500_000) {
      return NextResponse.json(
        { error: "ID proof image is too large. Please resize before uploading." },
        { status: 400 }
      );
    }

    let targetArtisanId = (body.artisan_id || "").trim();

    if (actor.isAdminRole && targetArtisanId) {
      // Admin may explicitly target an artisan
    } else {
      // Look up existing artisan row linked to logged-in session
      const existing = await resolveOrFindArtisan(actor);
      if (existing) {
        if (targetArtisanId && targetArtisanId !== existing.id && !canAccessArtisanRecord(actor, targetArtisanId)) {
          return NextResponse.json(
            { error: "Forbidden: you can only upload ID proof for your own artisan profile." },
            { status: 403 }
          );
        }
        targetArtisanId = existing.id;
      } else {
        // Auto-create a linked artisans row for this registered artisan so ID proof upload always works
        const cleanPhone = normalizeIndianPhone(actor.userPhone || actor.session?.phone || "");
        if (!cleanPhone) {
          return NextResponse.json(
            { error: "Missing verified mobile number on your artisan account. Please re-login." },
            { status: 400 }
          );
        }
        let place = "Belagavi, Karnataka";
        let craft = "Handloom & Craft";
        let experience = 3;
        const supabase = getSupabaseServerClient();
        if (supabase && actor.userId && /^[0-9a-f-]{36}$/i.test(actor.userId)) {
          const { data: ext } = await supabase
            .from("artisan_profiles")
            .select("village,district,craft_specialty,experience_years")
            .eq("profile_id", actor.userId)
            .maybeSingle();
          if (ext) {
            place = [ext.village, ext.district].filter(Boolean).join(", ") || place;
            craft = ext.craft_specialty || craft;
            experience = Math.max(1, Number(ext.experience_years) || experience);
          }
        }
        const created = await createArtisan({
          name: actor.session?.full_name || "Kalaasetu Artisan",
          phone: cleanPhone,
          place,
          craft,
          skills: craft,
          experience,
          language_pref: "kn-IN",
          profile_photo_url: "/images/crafts/artisan-laxmi.svg",
          verification_status: "pending",
        });
        targetArtisanId = created.id;
      }
    }

    if (!targetArtisanId) {
      return NextResponse.json({ error: "Could not resolve artisan record." }, { status: 400 });
    }

    // Upload resized image to private Supabase Storage bucket; fallback cleanly to data URL
    let storedUrl = rawUrl;
    let storageMode: "supabase-storage" | "local-fallback" = "local-fallback";
    const supabase = getSupabaseServerClient();

    if (supabase && rawUrl.startsWith("data:image/")) {
      const match = rawUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
      if (match) {
        const mimeType = match[1];
        const ext = mimeType.includes("png") ? "png" : mimeType.includes("webp") ? "webp" : "jpg";
        const buffer = Buffer.from(match[2], "base64");
        const safeId = targetArtisanId.replace(/[^a-zA-Z0-9_-]/g, "");
        const objectPath = `id-proofs/${safeId}/${Date.now()}.${ext}`;

        const uploadRes = await supabase.storage
          .from(PRIVATE_BUCKET)
          .upload(objectPath, buffer, {
            contentType: mimeType,
            upsert: true,
          });

        if (!uploadRes.error) {
          storedUrl = `${STORAGE_PREFIX}${objectPath}`;
          storageMode = "supabase-storage";
        }
      }
    }

    const updated = await updateArtisanIdProof(targetArtisanId, storedUrl);
    if (!updated) {
      return NextResponse.json({ error: "Artisan profile not found." }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      artisan_id: updated.id,
      verification_status: updated.verification_status || "pending",
      has_id_proof: true,
      storage: storageMode,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not upload ID proof." },
      { status: 500 }
    );
  }
}
