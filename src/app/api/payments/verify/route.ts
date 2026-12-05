import { z } from "zod";
import { apiError, apiOk, getClientIp, rateLimitedResponse, readJsonBody } from "@/lib/api";
import { checkRateLimit } from "@/lib/rate-limit";
import { fetchRazorpayPayment } from "@/lib/razorpay/client";
import { verifyCheckoutSignature } from "@/lib/razorpay/signature";
import { applyPaymentCaptured, confirmationUrl, findPaymentTarget } from "@/services/payments";

export const dynamic = "force-dynamic";

const verifyRequestSchema = z.object({
  razorpayOrderId: z.string().min(1).max(100),
  razorpayPaymentId: z.string().min(1).max(100),
  razorpaySignature: z.string().min(1).max(200),
});

export async function POST(request: Request) {
  const limit = await checkRateLimit("paymentVerify", getClientIp(request.headers));
  if (!limit.ok) return rateLimitedResponse(limit.retryAfterSeconds);

  const body = await readJsonBody(request, verifyRequestSchema);
  if (!body.ok) return body.response;

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) return apiError(503, "NOT_CONFIGURED", "Payment verification is unavailable");
  if (
    !verifyCheckoutSignature({
      orderId: body.data.razorpayOrderId,
      paymentId: body.data.razorpayPaymentId,
      signature: body.data.razorpaySignature,
      keySecret,
    })
  ) {
    return apiError(400, "INVALID_SIGNATURE", "Payment signature is invalid");
  }

  try {
    const target = await findPaymentTarget(body.data.razorpayOrderId);
    if (!target) return apiError(404, "UNKNOWN_ORDER", "Payment order was not found");
    const payment = await fetchRazorpayPayment(body.data.razorpayPaymentId);
    if (payment.order_id !== body.data.razorpayOrderId || payment.currency !== "INR") {
      return apiError(400, "ORDER_MISMATCH", "Payment does not match this order");
    }
    if (payment.status === "failed") return apiOk({ status: "failed" });
    if (payment.status !== "captured")
      return apiOk({ status: "pending", redirectUrl: confirmationUrl(target) }, { status: 202 });

    const outcome = await applyPaymentCaptured({
      razorpayOrderId: body.data.razorpayOrderId,
      razorpayPaymentId: body.data.razorpayPaymentId,
      amountPaise: payment.amount,
      method: payment.method,
      source: "verify",
    });
    if (outcome.status === "amount_mismatch") return apiOk({ status: "review" });
    if (outcome.status === "unknown_order")
      return apiError(404, "UNKNOWN_ORDER", "Payment order was not found");
    return apiOk({ status: "paid", redirectUrl: confirmationUrl(target) });
  } catch (error) {
    console.error("Payment verification failed", error);
    return apiError(502, "VERIFY_FAILED", "We could not verify the payment right now");
  }
}
