import "server-only";
import { apiError, apiOk, getClientIp, rateLimitedResponse, readJsonBody } from "@/lib/api";
import { isHoneypotTripped as tripped } from "@/lib/validation/common";
import { checkRateLimit } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";
import { bookingInputSchema } from "@/lib/validation/booking";
import { detailsMatchKind } from "@/lib/booking-rules";
import { consultationRepository } from "@/repositories/consultations";
import { upsertCustomer } from "@/services/customers";
import { createBookingFromInput } from "@/services/bookings";
import { PaymentError, startPayment } from "@/services/payments";
import { bookingPageUrl } from "@/lib/urls";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = await checkRateLimit("bookingCreate", ip);
  if (!limit.ok) return rateLimitedResponse(limit.retryAfterSeconds);

  const body = await readJsonBody(request, bookingInputSchema);
  if (!body.ok) return body.response;
  const input = body.data;

  if (tripped(input.website)) return apiOk({ status: "received" });
  if (!(await verifyTurnstile(input.turnstileToken ?? ""))) {
    return apiError(400, "SPAM_CHECK_FAILED", "Spam check failed");
  }

  const consultation = await consultationRepository.getById(input.consultationId);
  if (!consultation) {
    return apiError(404, "CONSULTATION_NOT_FOUND", "Consultation not found");
  }
  if (!detailsMatchKind(consultation.kind, input.details.type)) {
    return apiError(422, "DETAILS_MISMATCH", "These details do not match this consultation.");
  }

  try {
    const customerResult = await upsertCustomer({
      name: input.contact.name,
      email: input.contact.email,
      whatsappNumber: input.contact.whatsappNumber,
      whatsappOptIn: input.consent.whatsappConsent,
    });
    const { booking } = await createBookingFromInput({
      customer: customerResult.customer,
      consultation,
      input,
    });
    const checkout = await startPayment({ type: "booking", id: booking.id });
    return apiOk({
      status: "ready",
      bookingRef: booking.ref,
      checkout,
      confirmationUrl: bookingPageUrl(booking.ref),
    });
  } catch (error) {
    if (error instanceof PaymentError) {
      const status = error.code === "GATEWAY_ERROR" ? 502 : 409;
      return apiError(status, error.code, error.message);
    }
    throw error;
  }
}
