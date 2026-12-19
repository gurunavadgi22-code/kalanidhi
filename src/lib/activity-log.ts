import type { ActivityEventType, ActivityLogEntry, ActivityRole } from "@/lib/types";
import { appendActivityLog, listActivityLog } from "@/lib/data/store";

export interface LogActivityParams {
  phone: string;
  role: ActivityRole;
  eventType: ActivityEventType;
  meta?: Record<string, unknown>;
}

const FORBIDDEN_META_KEYS = /otp|password|passcode|token|secret|session|auth|key/i;

function sanitizeMeta(meta?: Record<string, unknown>): Record<string, unknown> | null {
  if (!meta) return null;
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(meta)) {
    if (FORBIDDEN_META_KEYS.test(key)) continue;
    if (value !== undefined) clean[key] = value;
  }
  return Object.keys(clean).length > 0 ? clean : null;
}

/**
 * Fire-and-forget activity logger backed by Supabase `activity_log`
 * with automatic local JSON fallback when Supabase env vars are absent.
 * Never throws so logging cannot interrupt user flows, and strips sensitive keys.
 */
export async function logActivity({
  phone,
  role,
  eventType,
  meta,
}: LogActivityParams): Promise<void> {
  try {
    await appendActivityLog({
      phone: (phone || "").replace(/\D/g, "").slice(-10) || (phone || "").trim(),
      role,
      event_type: eventType,
      meta: sanitizeMeta(meta),
    });
  } catch {
    // Deliberately swallow logging errors so main flows never fail.
  }
}

/**
 * Returns the newest activity log entries first (capped cleanly at 1..200).
 */
export async function getRecentActivity(limit = 50): Promise<ActivityLogEntry[]> {
  try {
    return await listActivityLog(limit);
  } catch {
    return [];
  }
}
