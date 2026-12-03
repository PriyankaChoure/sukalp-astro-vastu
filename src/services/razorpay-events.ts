import "server-only";
import type { RazorpayWebhookEvent } from "@/lib/razorpay/schemas";
import { applyPaymentCaptured, applyPaymentFailed, applyRefundProcessed } from "./payments";

export async function handleRazorpayEvent(event: RazorpayWebhookEvent): Promise<string | null> {
  if (event.event === "payment.captured") {
    const payment = event.payload.payment?.entity;
    if (!payment?.order_id) return "Captured payment has no order_id";
    if (payment.currency !== "INR")
      return `Captured payment currency is not INR: ${payment.currency ?? "missing"}`;
    const result = await applyPaymentCaptured({
      razorpayOrderId: payment.order_id,
      razorpayPaymentId: payment.id,
      amountPaise: payment.amount,
      method: payment.method,
      source: "webhook",
    });
    if (result.status === "unknown_order") return `Unknown Razorpay order: ${payment.order_id}`;
    if (result.status === "amount_mismatch")
      return `Captured amount mismatch for order ${payment.order_id}`;
    if (result.status === "needs_attention")
      return `Captured payment needs attention for order ${payment.order_id}`;
    return null;
  }

  if (event.event === "payment.failed") {
    const payment = event.payload.payment?.entity;
    if (!payment?.order_id) return "Failed payment has no order_id";
    await applyPaymentFailed({
      razorpayOrderId: payment.order_id,
      reason: payment.error_description ?? payment.error_reason ?? payment.error_code,
    });
    return null;
  }

  if (event.event === "refund.processed") {
    const refund = event.payload.refund?.entity;
    if (!refund?.payment_id) return "Processed refund has no payment_id";
    const result = await applyRefundProcessed({
      razorpayPaymentId: refund.payment_id,
      refundAmountPaise: refund.amount,
    });
    return result === "unknown_payment" ? `Unknown payment for refund ${refund.id}` : null;
  }

  return null;
}
