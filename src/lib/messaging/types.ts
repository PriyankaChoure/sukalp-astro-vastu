import type { MessageEvent, whatsappTemplates } from "@/config/messaging";

export type TemplateVariables<E extends MessageEvent> = {
  [K in (typeof whatsappTemplates)[E]["variables"][number]]: string;
};

export interface Recipient {
  name: string;
  email: string;
  whatsappNumber: string;
  whatsappConsent: boolean;
}

export interface EmailExtras {
  reference?: string;
  actionUrl?: string;
  actionLabel?: string;
  details?: ReadonlyArray<readonly [string, string]>;
}

export interface NotifyResult {
  whatsapp: "sent" | "failed" | "skipped";
  email: "sent" | "failed" | "skipped";
}

export type SendResult =
  { ok: true; messageId: string; dryRun: boolean } | { ok: false; error: string };
