import type { PaymentStatus } from "@prisma/client";

export const CAPTURABLE_FROM: readonly PaymentStatus[] = ["CREATED", "AUTHORIZED", "FAILED"];
export const REVIVABLE_TARGET_STATUSES = ["PENDING_PAYMENT", "EXPIRED"] as const;

export function classifyPayableStatus(status: string): "payable" | "already_paid" | "not_payable" {
  if (status === "PENDING_PAYMENT") return "payable";
  if (["PAID", "SCHEDULED", "COMPLETED", "SHIPPED", "DELIVERED"].includes(status)) {
    return "already_paid";
  }
  return "not_payable";
}

export function computeRefundState(
  payment: { amountPaise: number; refundedAmountPaise: number },
  refundPaise: number,
): { refundedAmountPaise: number; status: "REFUNDED" | "PARTIALLY_REFUNDED" } {
  const refundedAmountPaise = Math.min(
    payment.amountPaise,
    payment.refundedAmountPaise + Math.max(0, refundPaise),
  );
  return {
    refundedAmountPaise,
    status: refundedAmountPaise >= payment.amountPaise ? "REFUNDED" : "PARTIALLY_REFUNDED",
  };
}
