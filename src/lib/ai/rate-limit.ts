/**
 * Conservative in-memory sliding-window guard for Groq Free Tier.
 * Designed around 10 RPM / 100 RPD to avoid sudden 429 blocks across shared org limits.
 */
const MAX_PER_MINUTE = 10;
const MAX_PER_DAY = 100;

const minuteWindow: number[] = [];
const dayWindow: number[] = [];

export function checkGroqBudget(): { allowed: boolean; reason?: string } {
  const now = Date.now();
  const oneMinuteAgo = now - 60_000;
  const oneDayAgo = now - 86_400_000;

  while (minuteWindow.length > 0 && minuteWindow[0] < oneMinuteAgo) minuteWindow.shift();
  while (dayWindow.length > 0 && dayWindow[0] < oneDayAgo) dayWindow.shift();

  if (minuteWindow.length >= MAX_PER_MINUTE) {
    return { allowed: false, reason: "Groq free-tier guard reached (10 RPM). Using fallback." };
  }
  if (dayWindow.length >= MAX_PER_DAY) {
    return { allowed: false, reason: "Groq free-tier guard reached (100 RPD). Using fallback." };
  }

  minuteWindow.push(now);
  dayWindow.push(now);
  return { allowed: true };
}
