import type { MessageEvent } from "@/config/messaging";
import { emailSubjects } from "@/config/messaging";
import { business } from "@/config/business";
import { site } from "@/config/site";
import { theme } from "@/config/theme";
import type { EmailExtras, TemplateVariables } from "@/lib/messaging/types";

type Body = { heading: string; paragraphs: readonly string[] };

export const bodies: { [E in MessageEvent]: (variables: TemplateVariables<E>) => Body } = {
  bookingPaymentConfirmed: (v) => ({
    heading: "Payment received",
    paragraphs: [
      `Thank you, ${v.customerName}. Your payment for ${v.consultationName} is confirmed for booking ${v.bookingRef}.`,
    ],
  }),
  bookingScheduled: (v) => ({
    heading: "Your consultation is scheduled",
    paragraphs: [
      `Dear ${v.customerName}, your ${v.consultationName} is scheduled for ${v.dateTime}.`,
      v.joiningDetails,
    ],
  }),
  consultationFilesReady: (v) => ({
    heading: "Your consultation files are ready",
    paragraphs: [
      `Dear ${v.customerName}, the files for ${v.consultationName} are ready. This link expires in ${v.expiryDays} days.`,
    ],
  }),
  orderConfirmed: (v) => ({
    heading: "Order confirmed",
    paragraphs: [`Thank you, ${v.customerName}. Order ${v.orderRef} is confirmed for ${v.amount}.`],
  }),
  orderShipped: (v) => ({
    heading: "Your order has shipped",
    paragraphs: [
      `Dear ${v.customerName}, order ${v.orderRef} has shipped with ${v.courierName}.`,
      `Tracking number: ${v.trackingNumber}`,
    ],
  }),
  paymentFailed: (v) => ({
    heading: "Payment could not be completed",
    paragraphs: [
      `Dear ${v.customerName}, payment for ${v.itemName} could not be completed. Please retry using the link below.`,
    ],
  }),
  reminder24h: (v) => ({
    heading: "Consultation reminder",
    paragraphs: [
      `Dear ${v.customerName}, your ${v.consultationName} is tomorrow at ${v.dateTime}.`,
      v.joiningDetails,
    ],
  }),
  reminder1h: (v) => ({
    heading: "Consultation starting soon",
    paragraphs: [
      `Dear ${v.customerName}, your ${v.consultationName} begins in about one hour at ${v.dateTime}.`,
      v.joiningDetails,
    ],
  }),
};

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function safeUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function buildSubject(event: MessageEvent, reference?: string): string {
  const subject = emailSubjects[event];
  if (reference) return subject.replace("{ref}", reference);
  return subject
    .replace(/ \(\{ref\}\)/g, "")
    .replace("{ref}", "")
    .trim();
}

export function renderEmail<E extends MessageEvent>(
  event: E,
  variables: TemplateVariables<E>,
  extras: EmailExtras = {},
): { subject: string; html: string; text: string } {
  const body = (bodies[event] as (values: TemplateVariables<E>) => Body)(variables);
  const subject = buildSubject(event, extras.reference);
  const safeActionUrl = extras.actionUrl ? safeUrl(extras.actionUrl) : null;
  const details = extras.details ?? [];
  const heading = escapeHtml(body.heading);
  const paragraphs = body.paragraphs.map((paragraph) => escapeHtml(paragraph));
  const detailRows = details
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 0;color:${theme.colors.muted.foreground};">${escapeHtml(label)}</td><td style="padding:6px 0;text-align:right;color:${theme.colors.foreground};">${escapeHtml(value)}</td></tr>`,
    )
    .join("");
  const button =
    extras.actionLabel && safeActionUrl
      ? `<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="border-radius:${theme.radius.md};background:${theme.colors.primary.DEFAULT};"><a href="${escapeHtml(safeActionUrl)}" style="display:inline-block;padding:12px 20px;color:${theme.colors.primary.foreground};text-decoration:none;font-weight:bold;">${escapeHtml(extras.actionLabel)}</a></td></tr></table><p style="font-size:12px;color:${theme.colors.muted.foreground};">Copy link: ${escapeHtml(safeActionUrl)}</p>`
      : "";
  const preheader = escapeHtml(paragraphs[0] ?? body.heading);
  const html = `<!doctype html><html><body style="margin:0;background:${theme.colors.background};font-family:Arial,sans-serif;color:${theme.colors.foreground};"><div style="display:none;max-height:0;overflow:hidden;">${preheader}</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px;"><table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:100%;background:${theme.colors.surface};border:1px solid ${theme.colors.border};"><tr><td style="background:${theme.colors.primary.DEFAULT};padding:18px 24px;color:${theme.colors.primary.foreground};font-size:18px;font-weight:bold;">${escapeHtml(site.logo.text)}</td></tr><tr><td style="padding:24px;"><h1 style="margin:0 0 16px;color:${theme.colors.primary.DEFAULT};font-size:24px;">${heading}</h1>${paragraphs.map((paragraph) => `<p style="line-height:1.6;">${paragraph}</p>`).join("")}${detailRows ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${theme.colors.border};margin:16px 0;">${detailRows}</table>` : ""}${button}</td></tr><tr><td style="padding:18px 24px;background:${theme.colors.muted.DEFAULT};color:${theme.colors.muted.foreground};font-size:12px;">${escapeHtml(business.tradeName)} · ${escapeHtml(site.contact.email)} · ${escapeHtml(site.contact.phone)}<br>This is a service message about your booking or order.</td></tr></table></td></tr></table></body></html>`;
  const textParts = [body.heading, "", ...body.paragraphs];
  if (details.length) {
    textParts.push("", ...details.map(([label, value]) => `${label}: ${value}`));
  }
  if (extras.actionLabel && safeActionUrl)
    textParts.push("", `${extras.actionLabel}: ${safeActionUrl}`);
  textParts.push(
    "",
    `${business.tradeName}`,
    `${site.contact.email} · ${site.contact.phone}`,
    "This is a service message about your booking or order.",
  );
  return { subject, html, text: textParts.join("\n") };
}
