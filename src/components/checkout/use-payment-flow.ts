"use client";

import { useRef, useState } from "react";
import { postJson } from "@/lib/client-api";
import type { CheckoutParams } from "@/services/payments";
import { openRazorpay } from "./razorpay";

export type PaymentSession = {
  ref: string;
  confirmationUrl: string;
  checkout: CheckoutParams;
};

export function usePaymentFlow({
  onSettled,
  noun = "order",
}: {
  onSettled?: () => void;
  noun?: "order" | "booking";
} = {}) {
  const [session, setSession] = useState<PaymentSession | null>(null);
  const [paymentNote, setPaymentNote] = useState("");
  const [showOrderLink, setShowOrderLink] = useState(false);
  const sessionRef = useRef<PaymentSession | null>(null);

  const startSession = (next: PaymentSession) => {
    sessionRef.current = next;
    setSession(next);
    setPaymentNote("");
    setShowOrderLink(false);
  };

  const verifyPayment = async (verification: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) => {
    const activeSession = sessionRef.current;
    if (!activeSession) return;
    const result = await postJson<{
      status: "paid" | "pending" | "failed" | "review";
      redirectUrl?: string;
    }>("/api/payments/verify", verification);
    if (!result.ok) {
      onSettled?.();
      setPaymentNote(
        `We could not confirm your payment yet. Open your confirmation page for ${activeSession.ref}.`,
      );
      setShowOrderLink(true);
      return;
    }
    if (result.data.status === "paid" || result.data.status === "pending") {
      onSettled?.();
      window.location.assign(result.data.redirectUrl ?? activeSession.confirmationUrl);
      return;
    }
    if (result.data.status === "failed") {
      setPaymentNote("Payment failed. Please retry.");
      return;
    }
    onSettled?.();
    setPaymentNote(
      `We could not confirm your payment yet. Open your confirmation page for ${activeSession.ref}.`,
    );
    setShowOrderLink(true);
  };

  const payNow = async () => {
    const activeSession = sessionRef.current;
    if (!activeSession || activeSession.checkout.dryRun) return;
    const opened = await openRazorpay(activeSession.checkout, {
      onSuccess: (verification) =>
        void verifyPayment({
          razorpayOrderId: verification.razorpay_order_id,
          razorpayPaymentId: verification.razorpay_payment_id,
          razorpaySignature: verification.razorpay_signature,
        }),
      onDismiss: () =>
        setPaymentNote(
          `The payment window was closed. Your ${noun} is saved. You can pay now whenever you are ready.`,
        ),
      onFailure: () => setPaymentNote("Payment failed. Please retry."),
    });
    if (!opened) setPaymentNote("The payment window could not be loaded.");
  };

  const simulate = async () => {
    const activeSession = sessionRef.current;
    if (!activeSession) return;
    const result = await postJson<{ redirectUrl: string }>("/api/dev/payments/complete", {
      razorpayOrderId: activeSession.checkout.razorpayOrderId,
    });
    if (result.ok) {
      onSettled?.();
      window.location.assign(result.data.redirectUrl);
    } else {
      setPaymentNote("Could not simulate payment.");
    }
  };

  return {
    session,
    paymentNote,
    showOrderLink,
    startSession,
    payNow,
    simulate,
    verifyPayment,
  };
}
