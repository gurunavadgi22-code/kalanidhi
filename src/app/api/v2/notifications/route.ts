import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-v2";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { listNotifications } from "@/lib/data/marketplace-store";

export async function GET() {
  const user = await getSessionUser();
  const isAdmin = await isAdminAuthenticated();
  if (!user && !isAdmin) return NextResponse.json({ notifications: [] });
  const notifications = await listNotifications({
    profile_id: user?.id,
    phone: user?.phone,
    role: isAdmin ? "admin" : user?.role,
  });
  return NextResponse.json({ notifications });
}
