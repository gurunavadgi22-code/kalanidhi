import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-v2";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getEcosystemSummary,
  getPlatformSettings,
  listAllPayments,
  listAllProfiles,
  listArtisanProfilesExt,
  listBulkOrderRequests,
  listExtendedOrders,
  updatePlatformSettings,
} from "@/lib/data/marketplace-store";
import { listProducts, listArtisans } from "@/lib/data/store";

async function authorizeAdmin() {
  const cookieAdmin = await isAdminAuthenticated();
  if (cookieAdmin) return true;
  const session = await getSessionUser();
  return session?.role === "admin";
}

export async function GET() {
  if (!(await authorizeAdmin())) {
    return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  }

  const [
    summary,
    profiles,
    artisanExt,
    legacyArtisans,
    products,
    orders,
    bulkRequests,
    payments,
    settings,
  ] = await Promise.all([
    getEcosystemSummary(),
    listAllProfiles(),
    listArtisanProfilesExt(),
    listArtisans(),
    listProducts(),
    listExtendedOrders(),
    listBulkOrderRequests(),
    listAllPayments(),
    getPlatformSettings(),
  ]);

  return NextResponse.json({
    summary,
    profiles,
    artisanProfiles: artisanExt,
    legacyArtisans,
    products,
    orders,
    bulkRequests,
    payments,
    settings,
  });
}

export async function PATCH(req: Request) {
  if (!(await authorizeAdmin())) {
    return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  }
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const updated = await updatePlatformSettings({
    ...(typeof body.cod_enabled === "boolean" ? { cod_enabled: body.cod_enabled } : {}),
    ...(typeof body.online_payments_enabled === "boolean"
      ? { online_payments_enabled: body.online_payments_enabled }
      : {}),
    ...(typeof body.min_bulk_quantity === "number"
      ? { min_bulk_quantity: Math.max(1, Math.round(body.min_bulk_quantity)) }
      : {}),
  });
  return NextResponse.json({ settings: updated });
}
