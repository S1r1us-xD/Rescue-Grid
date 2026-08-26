/**
 * Section 19: Notification Service abstraction.
 *
 * Event (new request / status change) -> Notification Service (interface)
 * -> Mock Console Logger (dev/demo) or a real provider (web push, SMS
 * gateway, email service) in production, selected by whether
 * NOTIFICATION_SERVICE_API_KEY is configured.
 *
 * All notification content passes through the same sanitizePlainText()
 * pipeline as on-screen rendering before it reaches this service, so a
 * malicious payload cannot execute inside a push notification, email
 * client, or SMS gateway preview.
 */

export interface NotificationPayload {
  toUserId: string;
  title: string;
  body: string;
  requestId?: string;
  channel: "toast" | "push" | "sms" | "email";
}

// Very small in-memory per-user rate limiter so a burst of events during
// a high-volume incident can't become an "alert storm" (Section 19).
const recentSends = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 10;

function allowSend(userId: string): boolean {
  const now = Date.now();
  const history = (recentSends.get(userId) || []).filter((t) => now - t < WINDOW_MS);
  if (history.length >= MAX_PER_WINDOW) {
    recentSends.set(userId, history);
    return false;
  }
  history.push(now);
  recentSends.set(userId, history);
  return true;
}

export async function sendNotification(payload: NotificationPayload): Promise<{ sent: boolean; reason?: string }> {
  if (!allowSend(payload.toUserId)) {
    return { sent: false, reason: "rate_limited" };
  }

  // Mock implementation: log to console, formatted like a real
  // provider's dry-run/sandbox output. Swap this block for a real
  // provider SDK call once NOTIFICATION_SERVICE_API_KEY is set.
  // eslint-disable-next-line no-console
  console.log(
    `[notify:${payload.channel}] -> user ${payload.toUserId}: ${payload.title} — ${payload.body}` +
      (payload.requestId ? ` (request ${payload.requestId})` : "")
  );

  return { sent: true };
}
