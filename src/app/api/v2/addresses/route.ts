import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-v2";
import { addAddress, deleteAddress, listAddresses } from "@/lib/data/marketplace-store";
import { validateAddress } from "@/lib/validation";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ addresses: await listAddresses(user.id) });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const check = validateAddress({
    label: typeof body.label === "string" ? body.label : "Home",
    recipient_name: typeof body.recipient_name === "string" ? body.recipient_name : "",
    phone: typeof body.phone === "string" ? body.phone : "",
    village: typeof body.village === "string" ? body.village : "",
    street: typeof body.street === "string" ? body.street : "",
    district: typeof body.district === "string" ? body.district : "",
    state: typeof body.state === "string" ? body.state : "",
    pincode: typeof body.pincode === "string" ? body.pincode : "",
  });
  if (!check.ok || !check.value) {
    return NextResponse.json({ error: check.error || "Invalid address." }, { status: 400 });
  }

  const created = await addAddress(user.id, {
    label: check.value.label || "Home",
    recipient_name: check.value.recipient_name,
    phone: check.value.phone,
    village: check.value.village,
    street: check.value.street,
    district: check.value.district,
    state: check.value.state,
    pincode: check.value.pincode,
    is_default: Boolean(body.is_default),
  });
  return NextResponse.json({ address: created }, { status: 201 });
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id") || "";
  if (!id) return NextResponse.json({ error: "Address id is required." }, { status: 400 });
  await deleteAddress(user.id, id);
  return NextResponse.json({ ok: true });
}
