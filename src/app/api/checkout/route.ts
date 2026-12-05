import { NextResponse } from "next/server";
import { apiOk, apiError, getClientIp, rateLimitedResponse, readJsonBody } from "@/lib/api";
import { checkoutInputSchema } from "@/lib/validation/checkout";
import { normalizeCartItems } from "@/lib/validation/cart";
import { isHoneypotTripped } from "@/lib/validation/common";
import { checkRateLimit } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";
import { buildCartQuote } from "@/services/cart-quote";
import { upsertCustomer } from "@/services/customers";
import { createOrderFromQuote } from "@/services/orders";
import { PaymentError, startPayment } from "@/services/payments";
import { orderPageUrl } from "@/lib/urls";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const limit = await checkRateLimit("checkoutCreate", getClientIp(request.headers));
  if (!limit.ok) return rateLimitedResponse(limit.retryAfterSeconds);
  const body = await readJsonBody(request, checkoutInputSchema);
  if (!body.ok) return body.response;
  const input = body.data;
  if (isHoneypotTripped(input.website)) return apiOk({ status: "received" });
  const ip = getClientIp(request.headers);
  if (!(await verifyTurnstile(input.turnstileToken ?? "", ip))) {
    return apiError(400, "SPAM_CHECK_FAILED", "Security verification failed");
  }

  const quote = await buildCartQuote(normalizeCartItems(input.items), input.shipping.stateCode);
  if (quote.issues.length > 0 || quote.cart.lines.length === 0) {
    return new NextResponse(
      JSON.stringify({
        ok: false,
        error: {
          code: "CART_CHANGED",
          message: "Some items in your cart have changed",
          issues: quote.issues,
        },
      }),
      { status: 409, headers: { "Content-Type": "application/json" } },
    );
  }

  const upserted = await upsertCustomer({
    name: input.contact.name,
    email: input.contact.email,
    whatsappNumber: input.contact.whatsappNumber,
    whatsappOptIn: input.consent.whatsappConsent,
  });
  const created = await createOrderFromQuote({
    customer: upserted.customer,
    contact: input.contact,
    shipping: input.shipping,
    customerNote: input.customerNote,
    whatsappConsent: input.consent.whatsappConsent,
    quote,
  });
  try {
    const checkout = await startPayment({ type: "order", id: created.order.id });
    return apiOk({
      status: "ready",
      orderRef: created.order.ref,
      checkout,
      confirmationUrl: orderPageUrl(created.order.ref),
    });
  } catch (error) {
    if (error instanceof PaymentError) {
      if (error.code === "GATEWAY_ERROR") return apiError(502, "GATEWAY_ERROR", error.message);
      return apiError(409, error.code, error.message);
    }
    throw error;
  }
}
