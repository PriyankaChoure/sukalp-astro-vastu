import "server-only";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export async function recordAudit(input: {
  action: string;
  entityType: string;
  entityId: string;
  details?: Prisma.JsonObject;
}): Promise<void> {
  try {
    const ip =
      headers().get("x-forwarded-for")?.split(",")[0]?.trim() ?? headers().get("x-real-ip") ?? null;
    await db.adminAuditLog.create({
      data: { ...input, ip },
    });
  } catch {
    // Audit failures must not hide or roll back an already validated admin operation.
  }
}
