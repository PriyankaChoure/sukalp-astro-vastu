import "server-only";
import { db } from "@/lib/db";
import { sendNotification } from "@/services/notifications";
import type { MessageEvent } from "@/config/messaging";
import type { TemplateVariables } from "@/lib/messaging/types";
import { recordAudit } from "./audit";

export async function resendNotification(logId: string) {
  const log = await db.notificationLog.findUnique({
    where: { id: logId },
    include: { booking: true, order: true, customer: true },
  });
  if (!log) return { ok: false };
  const payload = log.payload;
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return { ok: false };
  const recipientName =
    "recipientName" in payload && typeof payload.recipientName === "string"
      ? payload.recipientName
      : (log.customer?.name ?? "Customer");
  const recipientEmail =
    "recipientEmail" in payload && typeof payload.recipientEmail === "string"
      ? payload.recipientEmail
      : (log.booking?.contactEmail ?? log.order?.contactEmail ?? log.customer?.email ?? "");
  const variables =
    "variables" in payload && payload.variables && typeof payload.variables === "object"
      ? (payload.variables as Record<string, string>)
      : {};
  const recipient = {
    name: recipientName,
    email: recipientEmail,
    whatsappNumber:
      log.booking?.contactWhatsapp ??
      log.order?.contactWhatsapp ??
      log.customer?.whatsappNumber ??
      "",
    whatsappConsent:
      log.booking?.whatsappConsent ??
      log.order?.whatsappConsent ??
      log.customer?.whatsappOptIn ??
      false,
  };
  const result = await sendNotification({
    event: log.event as MessageEvent,
    recipient,
    variables: variables as TemplateVariables<MessageEvent>,
    extras: "extras" in payload ? (payload.extras as never) : undefined,
    links: {
      customerId: log.customerId ?? undefined,
      bookingId: log.bookingId ?? undefined,
      orderId: log.orderId ?? undefined,
    },
  });
  await recordAudit({
    action: "notification_resend",
    entityType: "NotificationLog",
    entityId: logId,
    details: { whatsapp: result.whatsapp, email: result.email },
  });
  return { ok: true, result };
}
