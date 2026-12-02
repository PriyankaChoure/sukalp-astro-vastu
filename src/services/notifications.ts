import "server-only";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { whatsappTemplates } from "@/config/messaging";
import type { MessageEvent } from "@/config/messaging";
import { db } from "@/lib/db";
import { isValidWhatsAppNumber } from "@/lib/whatsapp-link";
import type { EmailExtras, NotifyResult, TemplateVariables } from "@/lib/messaging/types";
import { shouldAttemptWhatsApp, shouldSendEmail } from "@/lib/messaging/policy";
import { sendWhatsAppTemplate } from "@/lib/whatsapp/client";
import type { WhatsAppStatusUpdate } from "@/lib/whatsapp/status";
import { renderEmail } from "@/lib/email/templates";
import { sendEmail } from "@/lib/email/client";

export interface NotifyInput<E extends MessageEvent> {
  event: E;
  recipient: { name: string; email: string; whatsappNumber: string; whatsappConsent: boolean };
  variables: TemplateVariables<E>;
  extras?: EmailExtras;
  links: { customerId?: string; bookingId?: string; orderId?: string };
}

async function createLog(data: Prisma.NotificationLogUncheckedCreateInput) {
  try {
    return await db.notificationLog.create({ data });
  } catch (error) {
    console.error("Failed to create notification log", error);
    return null;
  }
}

async function updateLog(id: string, data: Prisma.NotificationLogUpdateInput) {
  try {
    await db.notificationLog.update({ where: { id }, data });
  } catch (error) {
    console.error("Failed to update notification log", error);
  }
}

export async function sendNotification<E extends MessageEvent>(
  input: NotifyInput<E>,
): Promise<NotifyResult> {
  try {
    const attemptedWhatsApp = shouldAttemptWhatsApp({
      whatsappConsent: input.recipient.whatsappConsent,
      numberIsValid: isValidWhatsAppNumber(input.recipient.whatsappNumber),
    });
    let whatsapp: NotifyResult["whatsapp"] = "skipped";
    let whatsappLogId: string | null = null;
    let whatsappSucceeded = false;

    if (attemptedWhatsApp) {
      const log = await createLog({
        event: input.event,
        channel: "WHATSAPP",
        status: "QUEUED",
        recipient: input.recipient.whatsappNumber,
        customerId: input.links.customerId,
        bookingId: input.links.bookingId,
        orderId: input.links.orderId,
        payload: {
          variables: input.variables as unknown as Prisma.JsonObject,
          extras: (input.extras ?? {}) as unknown as Prisma.JsonObject,
          recipientName: input.recipient.name,
          recipientEmail: input.recipient.email,
        },
      });
      whatsappLogId = log?.id ?? null;
      const sent = await sendWhatsAppTemplate(
        input.event,
        input.recipient.whatsappNumber,
        input.variables,
      );
      if (sent.ok) {
        whatsappSucceeded = true;
        whatsapp = "sent";
        if (whatsappLogId) {
          await updateLog(whatsappLogId, { status: "SENT", providerMessageId: sent.messageId });
        }
      } else {
        whatsapp = "failed";
        if (whatsappLogId) {
          await updateLog(whatsappLogId, { status: "FAILED", error: sent.error.slice(0, 500) });
        }
      }
    }

    let email: NotifyResult["email"] = "skipped";
    if (
      shouldSendEmail({
        event: input.event,
        attemptedWhatsApp,
        whatsappSucceeded,
      })
    ) {
      const rendered = renderEmail(input.event, input.variables, input.extras);
      const log = await createLog({
        event: input.event,
        channel: "EMAIL",
        status: "QUEUED",
        recipient: input.recipient.email,
        customerId: input.links.customerId,
        bookingId: input.links.bookingId,
        orderId: input.links.orderId,
        fallbackForId:
          attemptedWhatsApp && !whatsappSucceeded ? (whatsappLogId ?? undefined) : undefined,
        payload: {
          variables: input.variables as unknown as Prisma.JsonObject,
          extras: (input.extras ?? {}) as unknown as Prisma.JsonObject,
          recipientName: input.recipient.name,
          recipientEmail: input.recipient.email,
        },
      });
      const sent = await sendEmail({ to: input.recipient.email, ...rendered });
      if (sent.ok) {
        email = "sent";
        if (log) await updateLog(log.id, { status: "SENT", providerMessageId: sent.messageId });
      } else {
        email = "failed";
        if (log) await updateLog(log.id, { status: "FAILED", error: sent.error.slice(0, 500) });
      }
    }
    return { whatsapp, email };
  } catch (error) {
    console.error("Notification failed", whatsappErrorMessage(error));
    return { whatsapp: "failed", email: "failed" };
  }
}

function whatsappErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown notification error";
}

const fallbackPayloadSchema = z.object({
  variables: z.record(z.string(), z.string()),
  extras: z
    .object({
      reference: z.string().optional(),
      actionUrl: z.string().optional(),
      actionLabel: z.string().optional(),
      details: z.array(z.tuple([z.string(), z.string()])).optional(),
    })
    .optional()
    .default({}),
  recipientName: z.string(),
  recipientEmail: z.string(),
});

export async function sendEmailFallbackForFailedWhatsApp(log: {
  id: string;
  event: string;
  customerId: string | null;
  bookingId: string | null;
  orderId: string | null;
  payload: Prisma.JsonValue | null;
}) {
  try {
    const event = log.event as MessageEvent;
    if (!(event in whatsappTemplates)) return;
    const existing = await db.notificationLog.findFirst({
      where: {
        event: log.event,
        channel: "EMAIL",
        status: { not: "FAILED" },
        customerId: log.customerId,
        bookingId: log.bookingId,
        orderId: log.orderId,
      },
    });
    if (existing) return;
    const parsed = fallbackPayloadSchema.safeParse(log.payload);
    if (!parsed.success) return;
    const rendered = renderEmail(
      event,
      parsed.data.variables as unknown as TemplateVariables<typeof event>,
      parsed.data.extras,
    );
    const emailLog = await createLog({
      event,
      channel: "EMAIL",
      status: "QUEUED",
      recipient: parsed.data.recipientEmail,
      customerId: log.customerId,
      bookingId: log.bookingId,
      orderId: log.orderId,
      fallbackForId: log.id,
      ...(log.payload !== null ? { payload: log.payload } : {}),
    });
    const sent = await sendEmail({
      to: parsed.data.recipientEmail,
      ...rendered,
    });
    if (emailLog) {
      await updateLog(
        emailLog.id,
        sent.ok
          ? { status: "SENT", providerMessageId: sent.messageId }
          : { status: "FAILED", error: sent.error.slice(0, 500) },
      );
    }
  } catch (error) {
    console.error("Failed WhatsApp fallback failed", error);
  }
}

export async function applyWhatsAppStatusUpdate(update: WhatsAppStatusUpdate): Promise<void> {
  const allowedFrom: Record<
    WhatsAppStatusUpdate["status"],
    readonly ("QUEUED" | "SENT" | "DELIVERED")[]
  > = {
    SENT: ["QUEUED"],
    DELIVERED: ["QUEUED", "SENT"],
    FAILED: ["QUEUED", "SENT"],
  };
  try {
    const count = await db.notificationLog.updateMany({
      where: {
        channel: "WHATSAPP",
        providerMessageId: update.messageId,
        status: { in: [...allowedFrom[update.status]] },
      },
      data: {
        status: update.status,
        ...(update.error ? { error: update.error.slice(0, 500) } : {}),
      },
    });
    if (update.status === "FAILED" && count.count > 0) {
      const log = await db.notificationLog.findFirst({
        where: { channel: "WHATSAPP", providerMessageId: update.messageId },
      });
      if (log) await sendEmailFallbackForFailedWhatsApp(log);
    }
  } catch (error) {
    console.error("Failed to apply WhatsApp status update", error);
  }
}
