import { db } from "@/lib/db";
import { apiOk } from "@/lib/api";
import { normalizeWhatsAppNumber } from "@/lib/phone";
import { absoluteUrl } from "@/lib/urls";
import {
  notifyBookingPaid,
  notifyBookingScheduled,
  notifyFilesReady,
  notifyOrderPaid,
  notifyOrderShipped,
  notifyBookingPaymentFailed,
  notifyOrderPaymentFailed,
} from "@/services/notification-events";

export async function GET(request: Request) {
  if (process.env.NODE_ENV === "production") return new Response(null, { status: 404 });
  const url = new URL(request.url);
  const event = url.searchParams.get("event");
  const toEmail = url.searchParams.get("to_email");
  const toWhatsapp = url.searchParams.get("to_whatsapp");
  const skipWhatsapp = url.searchParams.get("skip_whatsapp") === "1";
  const order = url.searchParams.get("order") === "1";

  let normalizedWhatsapp: string | null = null;
  if (toWhatsapp) {
    normalizedWhatsapp = normalizeWhatsAppNumber(toWhatsapp);
    if (!normalizedWhatsapp) {
      return Response.json(
        { ok: false, error: { code: "INVALID_WHATSAPP", message: "Invalid WhatsApp number" } },
        { status: 400 },
      );
    }
  }

  if (
    event !== "bookingPaymentConfirmed" &&
    event !== "bookingScheduled" &&
    event !== "consultationFilesReady" &&
    event !== "orderConfirmed" &&
    event !== "orderShipped" &&
    event !== "paymentFailed"
  ) {
    return new Response(null, { status: 400 });
  }

  if (order) {
    const seedOrder = await db.order.findUnique({
      where: { ref: "OD-SAMPLE01" },
      include: { items: true },
    });
    if (!seedOrder) {
      return new Response("Run `npm run db:seed` first.", { status: 404 });
    }
    const demoOrder = {
      ...seedOrder,
      contactEmail: toEmail ?? seedOrder.contactEmail,
      contactWhatsapp: normalizedWhatsapp ?? seedOrder.contactWhatsapp,
      whatsappConsent: skipWhatsapp ? false : seedOrder.whatsappConsent,
      courierName: "Demo Courier",
      trackingNumber: "DEMO123456",
      trackingUrl: absoluteUrl("/shop"),
    };
    if (event === "orderShipped") return apiOk(await notifyOrderShipped(demoOrder));
    if (event === "paymentFailed") return apiOk(await notifyOrderPaymentFailed(demoOrder));
    if (event === "orderConfirmed") return apiOk(await notifyOrderPaid(demoOrder));
  } else {
    const booking = await db.booking.findUnique({ where: { ref: "BK-SAMPLE01" } });
    if (!booking) {
      return new Response("Run `npm run db:seed` first.", { status: 404 });
    }
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const demoBooking = {
      ...booking,
      contactEmail: toEmail ?? booking.contactEmail,
      contactWhatsapp: normalizedWhatsapp ?? booking.contactWhatsapp,
      whatsappConsent: skipWhatsapp ? false : booking.whatsappConsent,
      scheduledAt: tomorrow,
      meetingLink: "https://example.com/demo-meeting",
    };
    if (event === "bookingScheduled") return apiOk(await notifyBookingScheduled(demoBooking));
    if (event === "consultationFilesReady") {
      return apiOk(await notifyFilesReady(demoBooking, absoluteUrl("/download/demo-token"), 7));
    }
    if (event === "paymentFailed") return apiOk(await notifyBookingPaymentFailed(demoBooking));
    if (event === "bookingPaymentConfirmed") return apiOk(await notifyBookingPaid(demoBooking));
  }
  return new Response(null, { status: 400 });
}
