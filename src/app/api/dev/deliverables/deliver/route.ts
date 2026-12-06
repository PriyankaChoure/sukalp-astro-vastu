import { z } from "zod";
import { apiError, apiOk } from "@/lib/api";
import { db } from "@/lib/db";
import { deliverBookingFiles } from "@/services/deliverables";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return apiError(404, "NOT_FOUND", "Not found");
  }
  const url = new URL(request.url);
  const parsed = z.string().min(1).safeParse(url.searchParams.get("bookingRef"));
  if (!parsed.success) return apiError(422, "VALIDATION_FAILED", "bookingRef is required");
  const booking = await db.booking.findUnique({ where: { ref: parsed.data } });
  if (!booking) return apiError(404, "BOOKING_NOT_FOUND", "Booking not found");
  try {
    const result = await deliverBookingFiles(booking.id);
    return apiOk({ downloadUrl: result.downloadUrl, expiresAt: result.expiresAt.toISOString() });
  } catch (error) {
    return apiError(
      400,
      "DELIVERY_FAILED",
      error instanceof Error ? error.message : "Delivery failed",
    );
  }
}
