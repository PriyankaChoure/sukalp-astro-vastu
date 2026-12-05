"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { PaymentSession } from "./use-payment-flow";

export function PaymentPanel({
  session,
  paymentNote,
  showOrderLink,
  onPayAgain,
  onSimulate,
}: {
  session: PaymentSession | null;
  paymentNote: string;
  showOrderLink: boolean;
  onPayAgain: () => void;
  onSimulate: () => void;
}) {
  return (
    <div className="mt-4">
      {session?.checkout.dryRun ? (
        <div className="rounded-md border border-warning p-3">
          <p className="mb-3 text-sm">Development payment</p>
          <Button type="button" fullWidth onClick={onSimulate}>
            Simulate successful payment
          </Button>
        </div>
      ) : null}
      {session && !session.checkout.dryRun ? (
        <Button type="button" variant="outline" fullWidth className="mt-3" onClick={onPayAgain}>
          Open payment window again
        </Button>
      ) : null}
      {paymentNote ? (
        <p role="status" className="mt-4 text-sm">
          {paymentNote}
          {showOrderLink && session ? (
            <>
              {" "}
              <Link className="underline" href={session.confirmationUrl}>
                View your order/booking
              </Link>
            </>
          ) : null}
        </p>
      ) : null}
      <p className="mt-4 text-xs text-muted-foreground">
        Payments are processed securely by Razorpay.
      </p>
    </div>
  );
}
