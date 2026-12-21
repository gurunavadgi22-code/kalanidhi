import { NextResponse } from "next/server";
import { canAccessArtisanRecord, resolveActor } from "@/lib/authz";
import { listInventoryForProducts, setProductStock } from "@/lib/data/marketplace-store";
import { getProductById, listProducts } from "@/lib/data/store";
import { validateQuantity } from "@/lib/validation";

export async function GET(req: Request) {
  const productId = new URL(req.url).searchParams.get("product_id");
  if (productId) {
    const [inv] = await listInventoryForProducts([productId]);
    return NextResponse.json({ inventory: inv });
  }
  const products = await listProducts();
  const inventory = await listInventoryForProducts(products.map((p) => p.id));
  return NextResponse.json({ inventory });
}

export async function PATCH(req: Request) {
  const actor = await resolveActor();
  if (!actor.session && !actor.isAdmin) {
    return NextResponse.json({ error: "Artisan or admin login required." }, { status: 401 });
  }
  if (!actor.isAdminRole && actor.session?.role !== "artisan") {
    return NextResponse.json({ error: "Artisan or admin access required." }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const productId = typeof body.product_id === "string" ? body.product_id : "";
  const stockRes = validateQuantity(body.available_stock, 0, 100_000);
  if (!productId) return NextResponse.json({ error: "product_id is required." }, { status: 400 });
  if (!stockRes.ok) return NextResponse.json({ error: stockRes.error }, { status: 400 });

  const product = await getProductById(productId);
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  if (!canAccessArtisanRecord(actor, product.artisan_id)) {
    return NextResponse.json(
      { error: "Forbidden: you can only update stock for your own products." },
      { status: 403 }
    );
  }

  const threshold = Math.max(0, Number(body.low_stock_threshold ?? 5));
  const updated = await setProductStock(productId, stockRes.value!, threshold);
  return NextResponse.json({ inventory: updated });
}
