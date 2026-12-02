import "server-only";
import { randomUUID } from "node:crypto";
import type { MessageEvent } from "@/config/messaging";
import { whatsappApi } from "@/config/messaging";
import { env } from "@/lib/env";
import type { SendResult, TemplateVariables } from "@/lib/messaging/types";
import { buildTemplatePayload } from "./payload";

export async function sendWhatsAppTemplate<E extends MessageEvent>(
  event: E,
  to: string,
  variables: TemplateVariables<E>,
): Promise<SendResult> {
  const phoneNumberId = env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken = env.WHATSAPP_ACCESS_TOKEN;
  if (!phoneNumberId || !accessToken) {
    if (process.env.NODE_ENV === "production") {
      return { ok: false, error: "WhatsApp is not configured" };
    }
    console.warn("[whatsapp:dry-run]", event, to);
    return { ok: true, messageId: `dryrun-${randomUUID()}`, dryRun: true };
  }

  try {
    const response = await fetch(
      `https://graph.facebook.com/${whatsappApi.version}/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(buildTemplatePayload(event, to, variables)),
        cache: "no-store",
        signal: AbortSignal.timeout(whatsappApi.timeoutMs),
      },
    );
    const body: unknown = await response.json();
    if (response.ok && typeof body === "object" && body !== null) {
      const messages = (body as { messages?: unknown }).messages;
      if (Array.isArray(messages) && typeof messages[0] === "object" && messages[0] !== null) {
        const id = (messages[0] as { id?: unknown }).id;
        if (typeof id === "string" && id) return { ok: true, messageId: id, dryRun: false };
      }
    }
    let code = String(response.status);
    let message = "WhatsApp API request failed";
    if (typeof body === "object" && body !== null) {
      const error = (body as { error?: { code?: unknown; message?: unknown } }).error;
      if (error) {
        if (typeof error.code === "number" || typeof error.code === "string")
          code = String(error.code);
        if (typeof error.message === "string") message = error.message;
      }
    }
    return { ok: false, error: `${code}: ${message}`.slice(0, 500) };
  } catch (error) {
    const message = error instanceof Error ? error.message : "WhatsApp request failed";
    return { ok: false, error: message.slice(0, 500) };
  }
}
