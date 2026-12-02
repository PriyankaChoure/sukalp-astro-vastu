import type { MessageStatus } from "@prisma/client";
import { z } from "zod";

export interface WhatsAppStatusUpdate {
  messageId: string;
  status: Extract<MessageStatus, "SENT" | "DELIVERED" | "FAILED">;
  error?: string;
}

export function mapWhatsAppStatus(
  status: string,
): Extract<MessageStatus, "SENT" | "DELIVERED" | "FAILED"> | null {
  if (status === "sent") return "SENT";
  if (status === "delivered" || status === "read") return "DELIVERED";
  if (status === "failed") return "FAILED";
  return null;
}

const statusSchema = z.object({
  id: z.string(),
  status: z.string(),
  errors: z
    .array(
      z.object({
        code: z.union([z.string(), z.number()]).optional(),
        title: z.string().optional(),
        message: z.string().optional(),
      }),
    )
    .optional(),
});

export function extractStatusUpdates(payload: unknown): WhatsAppStatusUpdate[] {
  const envelope = z.object({
    entry: z
      .array(
        z.object({
          changes: z
            .array(
              z.object({
                value: z.object({ statuses: z.array(statusSchema).optional() }).optional(),
              }),
            )
            .optional(),
        }),
      )
      .optional(),
  });
  const parsed = envelope.safeParse(payload);
  if (!parsed.success) return [];
  const updates: WhatsAppStatusUpdate[] = [];
  for (const entry of parsed.data.entry ?? []) {
    for (const change of entry.changes ?? []) {
      for (const status of change.value?.statuses ?? []) {
        const mapped = mapWhatsAppStatus(status.status);
        if (!mapped) continue;
        const firstError = status.errors?.[0];
        let error: string | undefined;
        if (firstError) {
          const code = firstError.code !== undefined ? String(firstError.code) : "";
          const detail = firstError.title ?? firstError.message ?? "";
          error = code && detail ? `${code}: ${detail}` : detail || code || undefined;
        }
        updates.push({ messageId: status.id, status: mapped, error });
      }
    }
  }
  return updates;
}
