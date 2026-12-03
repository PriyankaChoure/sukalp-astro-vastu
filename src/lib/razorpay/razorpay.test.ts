import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { CAPTURABLE_FROM, classifyPayableStatus, computeRefundState } from "./rules";
import { verifyCheckoutSignature, verifyWebhookSignature } from "./signature";
import { webhookEventSchema } from "./schemas";

describe("Razorpay signatures", () => {
  const keySecret = "checkout-secret";
  const orderId = "order_123";
  const paymentId = "pay_456";
  const checkoutSignature = createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  it("verifies checkout signatures and rejects invalid variants", () => {
    const verify = (overrides: Partial<Parameters<typeof verifyCheckoutSignature>[0]> = {}) =>
      verifyCheckoutSignature({
        orderId,
        paymentId,
        signature: checkoutSignature,
        keySecret,
        ...overrides,
      });
    expect(verify()).toBe(true);
    expect(verify({ keySecret: "wrong" })).toBe(false);
    expect(verify({ orderId: paymentId, paymentId: orderId })).toBe(false);
    expect(verify({ signature: "not-hex" })).toBe(false);
    expect(verify({ signature: "" })).toBe(false);
  });

  it("verifies webhook signatures against the exact raw body", () => {
    const body = '{"event":"payment.captured"}';
    const secret = "webhook-secret";
    const signature = createHmac("sha256", secret).update(body).digest("hex");
    expect(verifyWebhookSignature(body, signature, secret)).toBe(true);
    expect(verifyWebhookSignature(`${body} `, signature, secret)).toBe(false);
    expect(verifyWebhookSignature(body, signature, "wrong")).toBe(false);
    expect(verifyWebhookSignature(body, null, secret)).toBe(false);
  });
});

describe("Razorpay payment rules", () => {
  it("classifies payable statuses and exposes capture states", () => {
    expect(classifyPayableStatus("PENDING_PAYMENT")).toBe("payable");
    expect(classifyPayableStatus("PAID")).toBe("already_paid");
    expect(classifyPayableStatus("SHIPPED")).toBe("already_paid");
    expect(classifyPayableStatus("CANCELLED")).toBe("not_payable");
    expect(CAPTURABLE_FROM).toEqual(["CREATED", "AUTHORIZED", "FAILED"]);
  });

  it("computes bounded refund totals", () => {
    const payment = { amountPaise: 1000, refundedAmountPaise: 0 };
    expect(computeRefundState(payment, 250)).toEqual({
      refundedAmountPaise: 250,
      status: "PARTIALLY_REFUNDED",
    });
    expect(computeRefundState({ ...payment, refundedAmountPaise: 500 }, 500)).toEqual({
      refundedAmountPaise: 1000,
      status: "REFUNDED",
    });
    expect(computeRefundState({ ...payment, refundedAmountPaise: 800 }, 500)).toEqual({
      refundedAmountPaise: 1000,
      status: "REFUNDED",
    });
    expect(computeRefundState(payment, -200)).toEqual({
      refundedAmountPaise: 0,
      status: "PARTIALLY_REFUNDED",
    });
  });
});

describe("Razorpay webhook schema", () => {
  it("parses supported and ignored events but rejects non-events", () => {
    expect(
      webhookEventSchema.safeParse({
        event: "payment.captured",
        payload: {
          payment: {
            entity: {
              id: "pay_123",
              order_id: "order_123",
              amount: 1000,
              currency: "INR",
              status: "captured",
            },
          },
        },
      }).success,
    ).toBe(true);
    expect(webhookEventSchema.safeParse({ event: "refund.processed" }).success).toBe(true);
    expect(webhookEventSchema.safeParse({ event: "order.paid" }).success).toBe(true);
    expect(webhookEventSchema.safeParse({ payload: {} }).success).toBe(false);
  });
});
