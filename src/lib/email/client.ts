import "server-only";
import { Resend } from "resend";
import { randomUUID } from "node:crypto";
import { env } from "@/lib/env";
import { site } from "@/config/site";
import type { SendResult } from "@/lib/messaging/types";

export async function sendEmail(input: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<SendResult> {
  const apiKey = env.RESEND_API_KEY;
  const from = env.EMAIL_FROM;
  if (!apiKey || !from) {
    if (process.env.NODE_ENV === "production")
      return { ok: false, error: "Email is not configured" };
    console.warn("[email:dry-run]", input.to, input.subject);
    return { ok: true, messageId: `dryrun-${randomUUID()}`, dryRun: true };
  }
  try {
    const resend = new Resend(apiKey);
    const replyTo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.contact.email)
      ? site.contact.email
      : undefined;
    const result = await resend.emails.send({
      from,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
      ...(replyTo ? { replyTo } : {}),
    });
    if (result.data?.id) return { ok: true, messageId: result.data.id, dryRun: false };
    const message = result.error?.message ?? "Email send failed";
    return { ok: false, error: message.slice(0, 500) };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Email send failed";
    return { ok: false, error: message.slice(0, 500) };
  }
}
