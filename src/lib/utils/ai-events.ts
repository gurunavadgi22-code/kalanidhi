/**
 * Lightweight browser event bus to open Kalaa AI drawer from any button
 * (Header, Homepage, Customer Dashboard, Artisan Dashboard) without duplicating chat UI.
 */
export const OPEN_KALAA_AI_EVENT = "kalaasetu:open-ai";

export function openKalaaAI(initialPrompt?: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(OPEN_KALAA_AI_EVENT, { detail: { prompt: initialPrompt || "" } })
  );
}
