import webpush from "web-push";
import { ComplianceResult } from "../types";

// Configure VAPID — set these env vars with keys from `npx web-push generate-vapid-keys`
if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    `mailto:${process.env.POLARIS_ALERT_EMAIL ?? "admin@polaris.app"}`,
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

export interface PushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

// In production, store subscriptions in a database
const subscriptions: PushSubscription[] = [];

export function registerPushSubscription(sub: PushSubscription): void {
  const exists = subscriptions.some((s) => s.endpoint === sub.endpoint);
  if (!exists) {
    subscriptions.push(sub);
    console.log(`[Polaris] Push subscription registered (total: ${subscriptions.length})`);
  }
}

export function removePushSubscription(endpoint: string): void {
  const idx = subscriptions.findIndex((s) => s.endpoint === endpoint);
  if (idx !== -1) subscriptions.splice(idx, 1);
}

function buildPushPayload(result: ComplianceResult): string {
  const icon =
    result.overallStatus === "blocked"  ? "🚫" :
    result.overallStatus === "approved" ? "✅" : "⚠️";

  const title = `${icon} Polaris — Transaction ${result.overallStatus.replace("_", " ").toUpperCase()}`;

  const body = result.flags.length > 0
    ? `Risk ${result.riskScore}/100 · ${result.flags.map((f) => f.type).join(", ")}`
    : `Risk score: ${result.riskScore}/100 — No flags detected`;

  return JSON.stringify({
    title,
    body,
    icon:  "/polaris-icon.png",
    badge: "/polaris-badge.png",
    tag:   result.transactionId,
    data: {
      transactionId: result.transactionId,
      status:        result.overallStatus,
      riskScore:     result.riskScore,
      url: `${process.env.POLARIS_DASHBOARD_URL ?? "http://localhost:3000"}?tx=${result.transactionId}`,
    },
    actions: result.overallStatus === "pending_review"
      ? [
          { action: "approve", title: "✅ Approve" },
          { action: "block",   title: "🚫 Block"   },
        ]
      : [],
  });
}

export async function sendPushNotification(result: ComplianceResult): Promise<void> {
  if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) {
    console.warn("[Polaris] VAPID keys not set — skipping push notifications");
    return;
  }

  if (subscriptions.length === 0) {
    console.warn("[Polaris] No push subscriptions registered");
    return;
  }

  const payload = buildPushPayload(result);
  const failed: string[] = [];

  await Promise.allSettled(
    subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(sub, payload);
      } catch (err: any) {
        if (err.statusCode === 410 || err.statusCode === 404) {
          failed.push(sub.endpoint);
        } else {
          console.error("[Polaris] Push failed for endpoint:", err.message);
        }
      }
    })
  );

  // Clean up expired subscriptions
  failed.forEach(removePushSubscription);

  console.log(`[Polaris] Push sent to ${subscriptions.length - failed.length} subscriber(s)`);
}
