import { NextResponse } from "next/server";
import { createProduct, getArtisanById, listProducts } from "@/lib/data/store";
import { resolveActor } from "@/lib/authz";
import { logActivity } from "@/lib/activity-log";
import type { PriceBreakdown } from "@/lib/types";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const category = url.searchParams.get("category") || undefined;
  const q = url.searchParams.get("q") || undefined;

  const products = await listProducts({ category, q });
  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  try {
    const actor = await resolveActor();
    if (!actor.session && !actor.isAdmin) {
      return NextResponse.json(
        { error: "Authentication required. Please log in as an artisan to publish products." },
        { status: 401 }
      );
    }
    if (!actor.isAdminRole && actor.session?.role !== "artisan") {
      return NextResponse.json(
        { error: "Forbidden: only artisans or admins can create products." },
        { status: 403 }
      );
    }

    const body = (await req.json()) as {
      artisan_id?: string;
      title_kn?: string;
      title_en?: string;
      description_kn?: string;
      description_en?: string;
      category?: string;
      price_min?: number;
      price_max?: number;
      price_breakdown?: PriceBreakdown;
      images?: string[];
      status?: "draft" | "published";
      material_cost?: number | null;
      labour_hours?: number | null;
      artisan_hourly_wage?: number | null;
      artisan_cost_price?: number | null;
      artisan_final_price?: number | null;
      ai_suggested_price_min?: number | null;
      ai_suggested_price_max?: number | null;
    };

    if (!body.title_en || !body.category) {
      return NextResponse.json({ error: "title_en and category are required." }, { status: 400 });
    }

    // SECURITY: Non-admin artisans may ONLY publish under their own verified artisan_id
    let targetArtisanId = body.artisan_id || "";
    if (!actor.isAdminRole) {
      const ownedLegacyIds = [...actor.artisanIds].filter(
        (id) => !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
      );
      if (ownedLegacyIds.length === 0) {
        return NextResponse.json(
          { error: "Please complete your artisan profile before publishing products." },
          { status: 403 }
        );
      }
      if (targetArtisanId && !ownedLegacyIds.includes(targetArtisanId)) {
        return NextResponse.json(
          { error: "Forbidden: you cannot publish products under another artisan's profile." },
          { status: 403 }
        );
      }
      targetArtisanId = ownedLegacyIds[0];
    } else if (!targetArtisanId) {
      targetArtisanId = "artisan-laxmi";
    }

    const toNullableNum = (v: unknown): number | null => {
      if (v === null || v === undefined || v === "") return null;
      const n = Number(v);
      return Number.isFinite(n) && n >= 0 ? n : null;
    };

    const priceMin = Math.max(50, Math.round(Number(body.price_min) || 500));
    const priceMax = Math.max(priceMin, Math.round(Number(body.price_max) || priceMin + 200));

    const product = await createProduct({
      artisan_id: targetArtisanId,
      title_kn: body.title_kn || body.title_en,
      title_en: body.title_en,
      description_kn: body.description_kn || "",
      description_en: body.description_en || "",
      category: body.category,
      price_min: priceMin,
      price_max: priceMax,
      price_breakdown: body.price_breakdown || {
        material_cost: Math.round(priceMin * 0.4),
        labour_hours: 6,
        labour_cost: Math.round(priceMin * 0.45),
        similar_avg: Math.round((priceMin + priceMax) / 2),
        explanation_en: "Calculated from artisan material and craft labour.",
        explanation_kn: "ಕಲಾವಿದರ ಸಾಮಗ್ರಿ ಮತ್ತು ಶ್ರಮದ ಆಧಾರದ ಮೇಲೆ ಬೆಲೆ.",
      },
      images:
        Array.isArray(body.images) && body.images.length > 0
          ? body.images
          : ["/images/products/indigo-saree.jpg"],
      status: body.status === "draft" ? "draft" : "published",
      material_cost: toNullableNum(body.material_cost),
      labour_hours: toNullableNum(body.labour_hours),
      artisan_hourly_wage: toNullableNum(body.artisan_hourly_wage),
      artisan_cost_price: toNullableNum(body.artisan_cost_price),
      artisan_final_price: toNullableNum(body.artisan_final_price),
      ai_suggested_price_min: toNullableNum(body.ai_suggested_price_min),
      ai_suggested_price_max: toNullableNum(body.ai_suggested_price_max),
    });

    if (product.status === "published") {
      const { artisan } = await getArtisanById(product.artisan_id);
      void logActivity({
        phone: artisan?.phone || "",
        role: "artisan",
        eventType: "product_published",
        meta: { product_id: product.id },
      });
    }

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not save product" },
      { status: 500 }
    );
  }
}
