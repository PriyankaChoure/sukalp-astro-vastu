import "server-only";
import { db } from "@/lib/db";
import { webhookEventSchema } from "@/lib/razorpay/schemas";
import { handleRazorpayEvent } from "@/services/razorpay-events";
import { recordAudit } from "./audit";

export async function retryWebhookEvent(id: string) {
  const event = await db.webhookEvent.findUnique({ where: { id } });
  if (!event) return { ok: false };
  try {
    const parsed = webhookEventSchema.safeParse(event.payload);
    if (!parsed.success) throw new Error("Invalid stored webhook payload");
    await handleRazorpayEvent({
      event: parsed.data.event,
      payload: parsed.data.payload as never,
    });
    await db.webhookEvent.update({ where: { id }, data: { processedAt: new Date(), error: null } });
    await recordAudit({ action: "webhook_retry", entityType: "WebhookEvent", entityId: id });
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Webhook retry failed";
    await db.webhookEvent.update({ where: { id }, data: { error: message.slice(0, 500) } });
    await recordAudit({
      action: "webhook_retry_failed",
      entityType: "WebhookEvent",
      entityId: id,
      details: { error: message },
    });
    return { ok: false, message };
  }
}
