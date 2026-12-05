import { z } from "zod";
import { DRY_RUN_ORDER_PREFIX } from "@/lib/razorpay/client";
import { apiOk, apiError, readJsonBody } from "@/lib/api";
import { applyPaymentCaptured, confirmationUrl, findPaymentTarget } from "@/services/payments";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return apiError(404, "NOT_FOUND", "Not found");
  }
  const body = await readJsonBody(
    request,
    z.object({ razorpayOrderId: z.string().min(1).max(100) }),
  );
  if (!body.ok) return body.response;
  if (!body.data.razorpayOrderId.startsWith(DRY_RUN_ORDER_PREFIX)) {
    return apiError(400, "NOT_DRY_RUN", "Only dry-run Razorpay orders can be completed here");
  }
  const target = await findPaymentTarget(body.data.razorpayOrderId);
  if (!target) return apiError(404, "UNKNOWN_ORDER", "Payment order was not found");
  const payment = await import("@/lib/db").then(({ db }) =>
    db.payment.findUnique({ where: { razorpayOrderId: body.data.razorpayOrderId } }),
  );
  if (!payment) return apiError(404, "UNKNOWN_ORDER", "Payment order was not found");
  await applyPaymentCaptured({
    razorpayOrderId: body.data.razorpayOrderId,
    razorpayPaymentId: `pay_dev_${Date.now()}`,
    amountPaise: payment.amountPaise,
    method: "dryrun",
    source: "verify",
  });
  return apiOk({ status: "paid", redirectUrl: confirmationUrl(target) });
}
