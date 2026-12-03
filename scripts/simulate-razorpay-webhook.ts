import { randomBytes, createHmac } from "node:crypto";
import { loadEnvConfig } from "@next/env";
import { PrismaClient } from "@prisma/client";

loadEnvConfig(process.cwd());

type EventKind = "captured" | "failed" | "refund";

function optionValue(args: string[], name: string): string | undefined {
  return args.find((arg) => arg.startsWith(`${name}=`))?.slice(name.length + 1);
}

function randomHex(): string {
  return randomBytes(7).toString("hex");
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const razorpayOrderId = args[0];
  const kind = (args[1] ?? "captured") as EventKind;
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!razorpayOrderId || !["captured", "failed", "refund"].includes(kind)) {
    throw new Error(
      "Usage: npm run simulate:webhook -- <razorpayOrderId> [captured|failed|refund] [--amount=paise] [--event-id=id] [--payment-id=id] [--url=...]",
    );
  }
  if (!webhookSecret) throw new Error("Missing RAZORPAY_WEBHOOK_SECRET");

  const prisma = new PrismaClient();
  try {
    const payment = await prisma.payment.findUnique({ where: { razorpayOrderId } });
    if (!payment) throw new Error(`Payment not found for Razorpay order ${razorpayOrderId}`);

    const amountText = optionValue(args, "--amount");
    const amount = amountText === undefined ? payment.amountPaise : Number(amountText);
    if (!Number.isInteger(amount) || amount < 0)
      throw new Error("--amount must be a non-negative integer in paise");

    const paymentId =
      optionValue(args, "--payment-id") ?? payment.razorpayPaymentId ?? `pay_sim_${randomHex()}`;
    if (kind === "refund") {
      if (!payment.razorpayPaymentId || paymentId !== payment.razorpayPaymentId) {
        throw new Error("Refund simulation requires the payment's stored Razorpay payment id");
      }
    }

    const event =
      kind === "refund"
        ? {
            event: "refund.processed",
            payload: {
              refund: {
                entity: {
                  id: `rfnd_sim_${randomHex()}`,
                  payment_id: paymentId,
                  amount,
                  status: "processed",
                },
              },
            },
          }
        : {
            event: kind === "captured" ? "payment.captured" : "payment.failed",
            payload: {
              payment: {
                entity: {
                  id: paymentId,
                  order_id: razorpayOrderId,
                  amount,
                  currency: "INR",
                  status: kind,
                  method: "upi",
                  ...(kind === "failed"
                    ? {
                        error_code: "BAD_REQUEST_ERROR",
                        error_description: "Simulated payment failure",
                        error_reason: "payment_failed",
                      }
                    : {}),
                },
              },
            },
          };
    const rawBody = JSON.stringify(event);
    const signature = createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
    const endpoint = optionValue(args, "--url") ?? "http://localhost:3000/api/webhooks/razorpay";
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-razorpay-signature": signature,
        "x-razorpay-event-id": optionValue(args, "--event-id") ?? `evt_sim_${randomHex()}`,
      },
      body: rawBody,
    });
    console.log(`HTTP ${response.status}`);
    console.log(await response.text());
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
