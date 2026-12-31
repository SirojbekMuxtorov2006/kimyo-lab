"use client";

import type { TrackedEventType } from "@/server/analytics";

/**
 * Non-blocking client event dispatcher for user actions
 * (lab_start, lab_complete, quiz_submit, ai_question, payment_initiated, content_share).
 */
export function trackClientEvent(
  type: TrackedEventType,
  payload?: Record<string, unknown>
): void {
  if (typeof window === "undefined") return;
  const body = JSON.stringify({ type, payload });
  try {
    if (typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/events", blob)) return;
    }
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      credentials: "same-origin",
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Analytics must never interrupt UX
  }
}
