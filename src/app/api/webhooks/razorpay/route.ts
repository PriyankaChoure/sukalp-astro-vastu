import { createHash } from "node:crypto";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { verifyWebhookSignature } from "@/lib/razorpay/signature";
import { webhookEventSchema } from "@/lib/razorpay/schemas";
import { handleRazorpayEvent } from "@/services/razorpay-events";

export const dynamic = "force-dynamic";

function isUniqueConstraintError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown webhook processing error";
}

export async function POST(request: Request): Promise<Response> {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) return new Response(null, { status: 500 });

  const rawBody = await request.text();
  if (
    !verifyWebhookSignature(rawBody, request.headers.get("x-razorpay-signature"), webhookSecret)
  ) {
    return new Response(null, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }
  const parsed = webhookEventSchema.safeParse(payload);
  if (!parsed.success) return new Response("Ignored", { status: 200 });

  const eventId =
    request.headers.get("x-razorpay-event-id") ||
    `body-${createHash("sha256").update(rawBody).digest("hex")}`;
  let logId: string;
  try {
    const log = await db.webhookEvent.create({
      data: {
        provider: "razorpay",
        eventId,
        eventType: parsed.data.event,
        payload: parsed.data as Prisma.InputJsonValue,
      },
    });
    logId = log.id;
  } catch (error) {
    if (!isUniqueConstraintError(error)) {
      console.error("Could not record Razorpay webhook", error);
      return new Response(null, { status: 500 });
    }
    const existing = await db.webhookEvent.findUnique({
      where: { provider_eventId: { provider: "razorpay", eventId } },
    });
    if (!existing) {
      console.error("Razorpay webhook duplicate could not be loaded", error);
      return new Response(null, { status: 500 });
    }
    if (existing.processedAt) return new Response("Duplicate", { status: 200 });
    logId = existing.id;
  }

  try {
    const note = await handleRazorpayEvent(parsed.data);
    await db.webhookEvent.update({
      where: { id: logId },
      data: { processedAt: new Date(), error: note },
    });
    return new Response("OK", { status: 200 });
  } catch (error) {
    const message = errorMessage(error);
    console.error("Razorpay webhook processing failed", error);
    try {
      await db.webhookEvent.update({
        where: { id: logId },
        data: { error: message },
      });
    } catch (logError) {
      console.error("Could not store Razorpay webhook processing error", logError);
    }
    return new Response(null, { status: 500 });
  }
}
