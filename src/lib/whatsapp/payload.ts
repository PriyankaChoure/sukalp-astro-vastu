import type { MessageEvent } from "@/config/messaging";
import { whatsappTemplates } from "@/config/messaging";
import type { TemplateVariables } from "@/lib/messaging/types";

export function sanitizeTemplateParam(value: string): string {
  const sanitized = value
    .replace(/[\r\n\t]+/g, " ")
    .replace(/ {2,}/g, " ")
    .trim()
    .slice(0, 1000);
  return sanitized || "-";
}

export function buildTemplatePayload<E extends MessageEvent>(
  event: E,
  to: string,
  variables: TemplateVariables<E>,
) {
  const template = whatsappTemplates[event];
  const names = template.variables as readonly string[];
  const values = variables as unknown as Record<string, string>;
  return {
    messaging_product: "whatsapp" as const,
    to,
    type: "template" as const,
    template: {
      name: template.name,
      language: { code: template.language },
      components: [
        {
          type: "body" as const,
          parameters: names.map((name) => ({
            type: "text" as const,
            text: sanitizeTemplateParam(values[name] ?? ""),
          })),
        },
      ],
    },
  };
}
