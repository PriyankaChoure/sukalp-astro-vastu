import "server-only";
import { randomBytes } from "node:crypto";
import { razorpayOrderSchema, razorpayPaymentSchema } from "./schemas";

export const DRY_RUN_ORDER_PREFIX = "order_dryrun_";

export class RazorpayApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RazorpayApiError";
  }
}

export function isRazorpayConfigured(): boolean {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

async function razorpayRequest<T>(
  path: string,
  schema: {
    safeParse: (
      input: unknown,
    ) => { success: true; data: T } | { success: false; error: { message: string } };
  },
  options: { method: "GET" | "POST"; body?: unknown },
): Promise<T> {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) throw new RazorpayApiError("Razorpay is not configured");
  let response: Response;
  try {
    response = await fetch(`https://api.razorpay.com/v1${path}`, {
      method: options.method,
      headers: {
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
        ...(options.body ? { "Content-Type": "application/json" } : {}),
      },
      ...(options.body ? { body: JSON.stringify(options.body) } : {}),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    throw new RazorpayApiError(error instanceof Error ? error.message : "Razorpay request failed");
  }
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  if (!response.ok) {
    const description =
      typeof data === "object" &&
      data !== null &&
      "error" in data &&
      typeof data.error === "object" &&
      data.error !== null &&
      "description" in data.error &&
      typeof data.error.description === "string"
        ? data.error.description
        : `Razorpay request failed with status ${response.status}`;
    throw new RazorpayApiError(description);
  }
  const parsed = schema.safeParse(data);
  if (!parsed.success)
    throw new RazorpayApiError(`Invalid Razorpay response: ${parsed.error.message}`);
  return parsed.data;
}

export async function createRazorpayOrder(input: {
  amountPaise: number;
  receipt: string;
  notes: Record<string, string>;
}): Promise<{ id: string; dryRun: boolean }> {
  if (!Number.isInteger(input.amountPaise) || input.amountPaise < 100) {
    throw new RangeError("Razorpay order amount must be an integer of at least 100 paise");
  }
  if (!isRazorpayConfigured()) {
    if (process.env.NODE_ENV === "production") {
      throw new RazorpayApiError("Razorpay is not configured");
    }
    return {
      id: `${DRY_RUN_ORDER_PREFIX}${randomBytes(7).toString("hex")}`,
      dryRun: true,
    };
  }
  const order = await razorpayRequest("/orders", razorpayOrderSchema, {
    method: "POST",
    body: {
      amount: input.amountPaise,
      currency: "INR",
      receipt: input.receipt,
      notes: input.notes,
    },
  });
  return { id: order.id, dryRun: false };
}

export async function fetchRazorpayPayment(paymentId: string) {
  return razorpayRequest(`/payments/${encodeURIComponent(paymentId)}`, razorpayPaymentSchema, {
    method: "GET",
  });
}
