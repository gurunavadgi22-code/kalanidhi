import { NextResponse } from "next/server";
import { getProductById, updateProduct } from "@/lib/data/store";
import { canAccessArtisanRecord, resolveActor } from "@/lib/authz";
import type { PriceBreakdown } from "@/lib/types";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const product = await getProductById(id);
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  const actor = await resolveActor();
  const canEditPrice = Boolean(
    actor.isAdminRole ||
      (actor.session?.role === "artisan" && canAccessArtisanRecord(actor, product.artisan_id))
  );
  return NextResponse.json({ product, can_edit_price: canEditPrice });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await resolveActor();
    if (!actor.session && !actor.isAdmin) {
      return NextResponse.json(
        { error: "Forbidden: artisan login required to update product pricing." },
        { status: 403 }
      );
    }

    if (!actor.isAdminRole && actor.session?.role !== "artisan") {
      return NextResponse.json(
        { error: "Forbidden: only artisans can edit product cost and pricing." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const existing = await getProductById(id);
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    if (!actor.isAdminRole && !canAccessArtisanRecord(actor, existing.artisan_id)) {
      return NextResponse.json(
        { error: "Forbidden: only the product's owning artisan or admin can save changes." },
        { status: 403 }
      );
    }

    const body = (await req.json().catch(() => ({}))) as {
      material_cost?: number | null;
      labour_hours?: number | null;
      artisan_hourly_wage?: number | null;
      artisan_cost_price?: number | null;
      artisan_final_price?: number | null;
      ai_suggested_price_min?: number | null;
      ai_suggested_price_max?: number | null;
      price_min?: number;
      price_max?: number;
      price_breakdown?: PriceBreakdown;
    };

    const toNum = (v: unknown): number | null | undefined => {
      if (v === undefined) return undefined;
      if (v === null || v === "") return null;
      const n = Number(v);
      return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : undefined;
    };

    const priceMin =
      body.price_min !== undefined
        ? Math.max(10, Math.round(Number(body.price_min) || existing.price_min))
        : undefined;
    const priceMax =
      body.price_max !== undefined
        ? Math.max(priceMin ?? existing.price_min, Math.round(Number(body.price_max) || existing.price_max))
        : undefined;

    const updated = await updateProduct(id, {
      material_cost: toNum(body.material_cost),
      labour_hours: toNum(body.labour_hours),
      artisan_hourly_wage: toNum(body.artisan_hourly_wage),
      artisan_cost_price: toNum(body.artisan_cost_price),
      artisan_final_price: toNum(body.artisan_final_price),
      ai_suggested_price_min: toNum(body.ai_suggested_price_min),
      ai_suggested_price_max: toNum(body.ai_suggested_price_max),
      price_min: priceMin,
      price_max: priceMax,
      price_breakdown: body.price_breakdown,
    });

    if (!updated) {
      return NextResponse.json({ error: "Could not update product." }, { status: 500 });
    }

    return NextResponse.json({ product: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not update product" },
      { status: 500 }
    );
  }
}
