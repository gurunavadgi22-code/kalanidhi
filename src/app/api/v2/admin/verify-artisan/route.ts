import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-v2";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { setArtisanVerification } from "@/lib/data/marketplace-store";

export async function PATCH(req: Request) {
  const isAdmin = (await isAdminAuthenticated()) || (await getSessionUser())?.role === "admin";
  if (!isAdmin) return NextResponse.json({ error: "Admin access required." }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const id = typeof body.id === "string" ? body.id : "";
  const status = body.status;
  if (!id || (status !== "verified" && status !== "rejected" && status !== "pending")) {
    return NextResponse.json({ error: "Valid artisan id and status are required." }, { status: 400 });
  }

  const updated = await setArtisanVerification(id, status);
  if (!updated) return NextResponse.json({ error: "Artisan profile not found." }, { status: 404 });
  return NextResponse.json({ artisanProfile: updated });
}
