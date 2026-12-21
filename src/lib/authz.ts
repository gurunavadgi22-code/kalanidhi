import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getSessionUser, type SessionPayload } from "@/lib/auth-v2";
import { getSupabaseServerClient } from "@/lib/data/supabase";
import { listArtisans } from "@/lib/data/store";
import { normalizeIndianPhone } from "@/lib/validation";

export interface AuthActor {
  session: SessionPayload | null;
  isAdmin: boolean;
  isAdminRole: boolean;
  userId: string | null;
  userPhone: string | null;
  artisanIds: Set<string>;
}

/**
 * Pure ownership checks (exported separately for deterministic unit testing).
 */
export function isSameCustomer(
  actor: Pick<AuthActor, "isAdminRole" | "userId" | "userPhone">,
  target: { profile_id?: string | null; phone?: string | null }
): boolean {
  if (actor.isAdminRole) return true;
  if (!actor.userId && !actor.userPhone) return false;
  if (actor.userId && target.profile_id && target.profile_id === actor.userId) return true;
  const targetPhone = normalizeIndianPhone(target.phone || "");
  if (actor.userPhone && targetPhone && targetPhone === actor.userPhone) return true;
  return false;
}

export function canAccessArtisanRecord(
  actor: Pick<AuthActor, "isAdminRole" | "artisanIds">,
  artisanId?: string | null
): boolean {
  if (actor.isAdminRole) return true;
  if (!artisanId) return false;
  return actor.artisanIds.has(artisanId);
}

export function canAccessOrder(
  actor: Pick<AuthActor, "isAdminRole" | "userId" | "userPhone" | "artisanIds">,
  order: {
    customer_profile_id?: string | null;
    customer_phone?: string | null;
    artisan_id?: string | null;
  }
): boolean {
  if (actor.isAdminRole) return true;
  if (isSameCustomer(actor, { profile_id: order.customer_profile_id, phone: order.customer_phone })) {
    return true;
  }
  return canAccessArtisanRecord(actor, order.artisan_id);
}

/**
 * Resolves the authenticated actor strictly from server-verified httpOnly cookies
 * and database ownership links. NEVER trusts user/artisan IDs from request bodies or query strings.
 */
export async function resolveActor(): Promise<AuthActor> {
  const [session, isAdminCookie] = await Promise.all([
    getSessionUser(),
    isAdminAuthenticated(),
  ]);

  const isAdminRole = Boolean(isAdminCookie || session?.role === "admin");
  const userPhone = session?.phone ? normalizeIndianPhone(session.phone) || null : null;
  const artisanIds = new Set<string>();

  if (session && (session.role === "artisan" || isAdminRole)) {
    const supabase = getSupabaseServerClient();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(session.id);

    if (supabase && isUuid) {
      const { data: extRows } = await supabase
        .from("artisan_profiles")
        .select("id, legacy_artisan_id")
        .eq("profile_id", session.id);
      for (const row of extRows || []) {
        if (row.id) artisanIds.add(String(row.id));
        if (row.legacy_artisan_id) artisanIds.add(String(row.legacy_artisan_id));
      }
    }

    // Bridge to legacy artisans table by normalized verified phone from session cookie
    if (userPhone) {
      const artisans = await listArtisans();
      for (const art of artisans) {
        if (normalizeIndianPhone(art.phone) === userPhone) {
          artisanIds.add(art.id);
        }
      }
    }
  }

  return {
    session,
    isAdmin: isAdminCookie,
    isAdminRole,
    userId: session?.id || null,
    userPhone,
    artisanIds,
  };
}
