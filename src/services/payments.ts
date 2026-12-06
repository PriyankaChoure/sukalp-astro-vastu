import "server-only";
import { PaymentPurpose, type Booking, type Order, type OrderItem } from "@prisma/client";
import { site } from "@/config/site";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import {
  DRY_RUN_ORDER_PREFIX,
  createRazorpayOrder,
  isRazorpayConfigured,
  RazorpayApiError,
} from "@/lib/razorpay/client";
import {
  CAPTURABLE_FROM,
  REVIVABLE_TARGET_STATUSES,
  classifyPayableStatus,
  computeRefundState,
} from "@/lib/razorpay/rules";
import { bookingPageUrl, orderPageUrl } from "@/lib/urls";
import { notifyBookingPaid, notifyOrderPaid } from "./notification-events";
import { issueInvoiceSafely } from "./invoices";

export class PaymentError extends Error {
  constructor(
    public readonly code: "NOT_FOUND" | "ALREADY_PAID" | "NOT_PAYABLE" | "GATEWAY_ERROR",
    message: string,
  ) {
    super(message);
    this.name = "PaymentError";
  }
}

export type PaymentTarget = { type: "booking" | "order"; id: string };
export interface CheckoutParams {
  keyId: string;
  razorpayOrderId: string;
  amountPaise: number;
  currency: "INR";
  name: string;
  description: string;
  prefill: { name: string; email: string; contact: string };
  ref: string;
  purpose: PaymentPurpose;
  dryRun: boolean;
}

export type CaptureOutcome =
  | { status: "captured" }
  | { status: "needs_attention" }
  | { status: "already_processed" }
  | { status: "unknown_order" }
  | { status: "amount_mismatch" };

type CaptureTransactionResult =
  | {
      status: "captured";
      purpose: PaymentPurpose;
      booking?: Booking;
      order?: Order & { items: OrderItem[] };
    }
  | { status: "needs_attention"; purpose: PaymentPurpose; ref: string; reason: string }
  | { status: "already_processed" }
  | { status: "unknown_order" }
  | { status: "amount_mismatch"; expected: number; received: number };

function isDryRunOrderId(razorpayOrderId: string): boolean {
  return razorpayOrderId.startsWith(DRY_RUN_ORDER_PREFIX);
}

export async function startPayment(target: PaymentTarget): Promise<CheckoutParams> {
  try {
    if (target.type === "booking") {
      const booking = await db.booking.findUnique({ where: { id: target.id } });
      if (!booking) throw new PaymentError("NOT_FOUND", "Booking not found");
      const payable = classifyPayableStatus(booking.status);
      if (payable === "already_paid")
        throw new PaymentError("ALREADY_PAID", "This booking is already paid");
      if (payable !== "payable")
        throw new PaymentError("NOT_PAYABLE", "This booking cannot be paid");
      const payment = await preparePayment({
        purpose: PaymentPurpose.BOOKING,
        targetId: booking.id,
        ref: booking.ref,
        amountPaise: booking.amountPaise,
      });
      return checkoutParams(
        payment,
        booking.ref,
        PaymentPurpose.BOOKING,
        booking.contactName,
        booking.contactEmail,
        booking.contactWhatsapp,
        booking.consultationName,
      );
    }

    const order = await db.order.findUnique({ where: { id: target.id } });
    if (!order) throw new PaymentError("NOT_FOUND", "Order not found");
    const payable = classifyPayableStatus(order.status);
    if (payable === "already_paid")
      throw new PaymentError("ALREADY_PAID", "This order is already paid");
    if (payable !== "payable") throw new PaymentError("NOT_PAYABLE", "This order cannot be paid");
    const payment = await preparePayment({
      purpose: PaymentPurpose.ORDER,
      targetId: order.id,
      ref: order.ref,
      amountPaise: order.totalPaise,
    });
    return checkoutParams(
      payment,
      order.ref,
      PaymentPurpose.ORDER,
      order.contactName,
      order.contactEmail,
      order.contactWhatsapp,
      `Order ${order.ref}`,
    );
  } catch (error) {
    if (error instanceof PaymentError) throw error;
    if (error instanceof RazorpayApiError) {
      console.error("Razorpay order creation failed", error);
      throw new PaymentError("GATEWAY_ERROR", "Payment gateway is temporarily unavailable");
    }
    throw error;
  }
}

function checkoutParams(
  payment: { razorpayOrderId: string; amountPaise: number },
  ref: string,
  purpose: PaymentPurpose,
  name: string,
  email: string,
  whatsapp: string,
  description: string,
): CheckoutParams {
  return {
    keyId: env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "",
    razorpayOrderId: payment.razorpayOrderId,
    amountPaise: payment.amountPaise,
    currency: "INR",
    name: site.name,
    description,
    prefill: { name, email, contact: `+${whatsapp}` },
    ref,
    purpose,
    dryRun: isDryRunOrderId(payment.razorpayOrderId),
  };
}

async function preparePayment(input: {
  purpose: PaymentPurpose;
  targetId: string;
  ref: string;
  amountPaise: number;
}) {
  const where =
    input.purpose === PaymentPurpose.BOOKING
      ? { bookingId: input.targetId }
      : { orderId: input.targetId };
  const latest = await db.payment.findFirst({
    where: { ...where, status: { in: ["CREATED", "FAILED"] } },
    orderBy: { createdAt: "desc" },
  });
  const expectedDryRun = !isRazorpayConfigured() && process.env.NODE_ENV !== "production";
  if (
    latest &&
    latest.amountPaise === input.amountPaise &&
    isDryRunOrderId(latest.razorpayOrderId) === expectedDryRun
  ) {
    return latest;
  }

  const gatewayOrder = await createRazorpayOrder({
    amountPaise: input.amountPaise,
    receipt: input.ref,
    notes: {
      purpose: input.purpose,
      ref: input.ref,
    },
  });
  return db.payment.create({
    data: {
      purpose: input.purpose,
      ...(input.purpose === PaymentPurpose.BOOKING
        ? { bookingId: input.targetId }
        : { orderId: input.targetId }),
      amountPaise: input.amountPaise,
      razorpayOrderId: gatewayOrder.id,
    },
  });
}

export async function applyPaymentCaptured(input: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  amountPaise: number;
  method?: string | null;
  source: "webhook" | "verify";
}): Promise<CaptureOutcome> {
  const result = await db.$transaction(async (tx): Promise<CaptureTransactionResult> => {
    const payment = await tx.payment.findUnique({
      where: { razorpayOrderId: input.razorpayOrderId },
    });
    if (!payment) return { status: "unknown_order" };
    if (!CAPTURABLE_FROM.includes(payment.status)) return { status: "already_processed" };
    if (payment.amountPaise !== input.amountPaise) {
      return {
        status: "amount_mismatch",
        expected: payment.amountPaise,
        received: input.amountPaise,
      };
    }
    const gate = await tx.payment.updateMany({
      where: { id: payment.id, status: { in: [...CAPTURABLE_FROM] } },
      data: {
        status: "CAPTURED",
        razorpayPaymentId: input.razorpayPaymentId,
        method: input.method ?? null,
        capturedAt: new Date(),
        failureReason: null,
      },
    });
    if (gate.count === 0) return { status: "already_processed" };

    if (payment.purpose === PaymentPurpose.BOOKING && payment.bookingId) {
      const booking = await tx.booking.findUnique({ where: { id: payment.bookingId } });
      if (!booking)
        return {
          status: "needs_attention",
          purpose: payment.purpose,
          ref: payment.bookingId,
          reason: "booking record is missing",
        };
      if (!REVIVABLE_TARGET_STATUSES.some((status) => status === booking.status)) {
        return {
          status: "needs_attention",
          purpose: payment.purpose,
          ref: booking.ref,
          reason: `booking is ${booking.status}`,
        };
      }
      const targetGate = await tx.booking.updateMany({
        where: {
          id: booking.id,
          status: { in: [...REVIVABLE_TARGET_STATUSES] },
        },
        data: { status: "PAID", paidAt: new Date() },
      });
      if (targetGate.count === 0) {
        const latest = await tx.booking.findUnique({ where: { id: booking.id } });
        return {
          status: "needs_attention",
          purpose: payment.purpose,
          ref: booking.ref,
          reason: `booking is ${latest?.status ?? "missing"}`,
        };
      }
      const updated = await tx.booking.findUnique({ where: { id: booking.id } });
      if (!updated) {
        return {
          status: "needs_attention",
          purpose: payment.purpose,
          ref: booking.ref,
          reason: "booking disappeared after payment capture",
        };
      }
      return { status: "captured", purpose: payment.purpose, booking: updated };
    }

    if (payment.purpose === PaymentPurpose.ORDER && payment.orderId) {
      const order = await tx.order.findUnique({
        where: { id: payment.orderId },
        include: { items: true },
      });
      if (!order)
        return {
          status: "needs_attention",
          purpose: payment.purpose,
          ref: payment.orderId,
          reason: "order record is missing",
        };
      if (!REVIVABLE_TARGET_STATUSES.some((status) => status === order.status)) {
        return {
          status: "needs_attention",
          purpose: payment.purpose,
          ref: order.ref,
          reason: `order is ${order.status}`,
        };
      }
      const targetGate = await tx.order.updateMany({
        where: {
          id: order.id,
          status: { in: [...REVIVABLE_TARGET_STATUSES] },
        },
        data: { status: "PAID", paidAt: new Date() },
      });
      if (targetGate.count === 0) {
        const latest = await tx.order.findUnique({ where: { id: order.id } });
        return {
          status: "needs_attention",
          purpose: payment.purpose,
          ref: order.ref,
          reason: `order is ${latest?.status ?? "missing"}`,
        };
      }
      const updated = await tx.order.findUnique({
        where: { id: order.id },
        include: { items: true },
      });
      if (!updated) {
        return {
          status: "needs_attention",
          purpose: payment.purpose,
          ref: order.ref,
          reason: "order disappeared after payment capture",
        };
      }
      return { status: "captured", purpose: payment.purpose, order: updated };
    }
    return {
      status: "needs_attention",
      purpose: payment.purpose,
      ref: input.razorpayOrderId,
      reason: "payment target relation is missing",
    };
  });

  if (result.status === "captured") {
    if (result.booking) {
      await settleWithin(
        Promise.allSettled([
          issueInvoiceSafely({ type: "booking", id: result.booking.id }),
          notifyBookingPaid(result.booking),
        ]),
        4000,
      );
    } else if (result.order) {
      await settleWithin(
        Promise.allSettled([
          issueInvoiceSafely({ type: "order", id: result.order.id }),
          notifyOrderPaid(result.order),
        ]),
        4000,
      );
    }
    // M11 will issue the GST invoice after capture.
    return { status: "captured" };
  }
  if (result.status === "needs_attention") {
    console.error("Captured payment needs manual attention", {
      purpose: result.purpose,
      ref: result.ref,
      reason: result.reason,
    });
    return { status: "needs_attention" };
  }
  if (result.status === "amount_mismatch") {
    console.error("Captured payment amount mismatch", {
      razorpayOrderId: input.razorpayOrderId,
      expected: result.expected,
      received: result.received,
    });
    return { status: "amount_mismatch" };
  }
  return { status: result.status };
}

async function settleWithin(promise: Promise<unknown>, timeoutMs: number): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      promise.then(
        () => undefined,
        () => undefined,
      ),
      new Promise<void>((resolve) => {
        timer = setTimeout(resolve, timeoutMs);
      }),
    ]);
  } catch {
    return;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function applyPaymentFailed(input: {
  razorpayOrderId: string;
  reason?: string | null;
}): Promise<{ updated: boolean }> {
  const result = await db.payment.updateMany({
    where: { razorpayOrderId: input.razorpayOrderId, status: { in: [...CAPTURABLE_FROM] } },
    data: { status: "FAILED", failureReason: input.reason?.slice(0, 300) ?? null },
  });
  return { updated: result.count > 0 };
}

export async function applyRefundProcessed(input: {
  razorpayPaymentId: string;
  refundAmountPaise: number;
}): Promise<"unknown_payment" | "applied"> {
  return db.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({
      where: { razorpayPaymentId: input.razorpayPaymentId },
    });
    if (!payment) return "unknown_payment";
    const refund = computeRefundState(payment, input.refundAmountPaise);
    await tx.payment.update({
      where: { id: payment.id },
      data: {
        refundedAmountPaise: refund.refundedAmountPaise,
        status: refund.status,
      },
    });
    return "applied";
  });
}

export async function findPaymentTarget(
  razorpayOrderId: string,
): Promise<{ purpose: PaymentPurpose; ref: string } | null> {
  const payment = await db.payment.findUnique({
    where: { razorpayOrderId },
    include: { booking: { select: { ref: true } }, order: { select: { ref: true } } },
  });
  if (!payment) return null;
  const ref = payment.booking?.ref ?? payment.order?.ref;
  return ref ? { purpose: payment.purpose, ref } : null;
}

export function confirmationUrl(target: { purpose: PaymentPurpose; ref: string }): string {
  return target.purpose === PaymentPurpose.BOOKING
    ? bookingPageUrl(target.ref)
    : orderPageUrl(target.ref);
}
