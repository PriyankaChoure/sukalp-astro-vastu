import { apiError, apiOk } from "@/lib/api";
import { db } from "@/lib/db";
import { bookingPageUrl, orderPageUrl, bookingInvoiceUrl, orderInvoiceUrl } from "@/lib/urls";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return apiError(404, "NOT_FOUND", "Not found");
  }
  const url = new URL(request.url);
  const ref = url.searchParams.get("ref");
  if (!ref) return apiError(422, "VALIDATION_FAILED", "ref is required");
  if (ref.startsWith("BK-")) {
    const booking = await db.booking.findUnique({ where: { ref } });
    if (!booking) return apiError(404, "NOT_FOUND", "Booking not found");
    return apiOk({
      statusUrl: bookingPageUrl(ref),
      invoiceUrl: bookingInvoiceUrl(ref),
    });
  }
  if (ref.startsWith("OD-")) {
    const order = await db.order.findUnique({ where: { ref } });
    if (!order) return apiError(404, "NOT_FOUND", "Order not found");
    return apiOk({
      statusUrl: orderPageUrl(ref),
      invoiceUrl: orderInvoiceUrl(ref),
    });
  }
  return apiError(404, "NOT_FOUND", "Reference not found");
}
