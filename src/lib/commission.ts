import { randomInt } from "node:crypto";
import { getServerEnv } from "@/lib/env";

/**
 * Calculates the admin commission earned on a cancelled order (default 15%,
 * configurable via ADMIN_COMMISSION_PERCENT env var).
 */
export function calculateCancellationCommission(totalAmount: number): {
  percent: number;
  amount: number;
} {
  const { adminCommissionPercent } = getServerEnv();
  const safeTotal = Math.max(0, Number(totalAmount) || 0);
  const amount = Math.round(((safeTotal * adminCommissionPercent) / 100) * 100) / 100;
  return { percent: adminCommissionPercent, amount };
}

/**
 * Generates a random 4-digit delivery OTP (demo mode — displayed in-app on buyer
 * tracking page when status is out_for_delivery, zero SMS cost).
 */
export function generateDeliveryOtp(): string {
  return String(randomInt(1000, 10000));
}

export const CANCELLABLE_ORDER_STATUSES = new Set([
  "placed",
  "confirmed",
  "preparing",
  "ready_for_dispatch",
]);
