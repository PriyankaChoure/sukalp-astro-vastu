import "server-only";
import type { Booking, Order, OrderItem } from "@prisma/client";
import { shipping } from "@/config/shipping";
import { formatDateTimeIst, firstName } from "@/lib/format";
import { formatInr } from "@/lib/money";
import { bookingPageUrl, orderPageUrl } from "@/lib/urls";
import type { NotifyResult } from "@/lib/messaging/types";
import { sendNotification } from "./notifications";

type BookingForNotification = Booking;
type OrderForNotification = Order & { items: OrderItem[] };

export async function notifyBookingPaid(booking: BookingForNotification): Promise<NotifyResult> {
  return sendNotification({
    event: "bookingPaymentConfirmed",
    recipient: {
      name: booking.contactName,
      email: booking.contactEmail,
      whatsappNumber: booking.contactWhatsapp,
      whatsappConsent: booking.whatsappConsent,
    },
    variables: {
      customerName: firstName(booking.contactName),
      consultationName: booking.consultationName,
      bookingRef: booking.ref,
    },
    extras: {
      reference: booking.ref,
      actionUrl: bookingPageUrl(booking.ref),
      actionLabel: "View your booking",
      details: [
        ["Reference", booking.ref],
        ["Consultation", booking.consultationName],
        ["Duration", `${booking.durationMinutes} minutes`],
        ["Amount paid", formatInr(booking.amountPaise)],
      ],
    },
    links: { customerId: booking.customerId, bookingId: booking.id },
  });
}

export async function notifyBookingScheduled(
  booking: BookingForNotification,
): Promise<NotifyResult> {
  if (!booking.scheduledAt) {
    console.error("Cannot notify booking scheduled without scheduledAt", booking.ref);
    return { whatsapp: "skipped", email: "skipped" };
  }
  const dateTime = formatDateTimeIst(booking.scheduledAt);
  const joiningDetails = booking.meetingLink
    ? `Join at ${booking.meetingLink}`
    : booking.mode === "PHONE"
      ? "We will call you on your WhatsApp number"
      : "A meeting link will be shared before the session";
  return sendNotification({
    event: "bookingScheduled",
    recipient: {
      name: booking.contactName,
      email: booking.contactEmail,
      whatsappNumber: booking.contactWhatsapp,
      whatsappConsent: booking.whatsappConsent,
    },
    variables: {
      customerName: firstName(booking.contactName),
      consultationName: booking.consultationName,
      dateTime,
      joiningDetails,
    },
    extras: {
      reference: booking.ref,
      ...(booking.meetingLink
        ? { actionUrl: booking.meetingLink, actionLabel: "Join the session" }
        : {}),
      details: [
        ["Reference", booking.ref],
        ["Date and time", dateTime],
        ["Session details", joiningDetails],
      ],
    },
    links: { customerId: booking.customerId, bookingId: booking.id },
  });
}

export async function notifyFilesReady(
  booking: BookingForNotification,
  downloadUrl: string,
  expiryDays = shipping.digitalDelivery.linkExpiryDays,
): Promise<NotifyResult> {
  return sendNotification({
    event: "consultationFilesReady",
    recipient: {
      name: booking.contactName,
      email: booking.contactEmail,
      whatsappNumber: booking.contactWhatsapp,
      whatsappConsent: booking.whatsappConsent,
    },
    variables: {
      customerName: firstName(booking.contactName),
      consultationName: booking.consultationName,
      downloadUrl,
      expiryDays: String(expiryDays),
    },
    extras: {
      reference: booking.ref,
      actionUrl: downloadUrl,
      actionLabel: "Download files",
      details: [
        ["Reference", booking.ref],
        ["Expires in", `${expiryDays} days`],
      ],
    },
    links: { customerId: booking.customerId, bookingId: booking.id },
  });
}

export async function notifyOrderPaid(order: OrderForNotification): Promise<NotifyResult> {
  const details: ReadonlyArray<readonly [string, string]> = [
    ...order.items.map((item): readonly [string, string] => [
      `${item.name} × ${item.quantity}`,
      formatInr(item.lineTotalPaise),
    ]),
    ["Shipping", order.shippingFeePaise === 0 ? "Free" : formatInr(order.shippingFeePaise)],
    ["Total paid", formatInr(order.totalPaise)],
  ];
  return sendNotification({
    event: "orderConfirmed",
    recipient: {
      name: order.contactName,
      email: order.contactEmail,
      whatsappNumber: order.contactWhatsapp,
      whatsappConsent: order.whatsappConsent,
    },
    variables: {
      customerName: firstName(order.contactName),
      orderRef: order.ref,
      amount: formatInr(order.totalPaise),
    },
    extras: {
      reference: order.ref,
      actionUrl: orderPageUrl(order.ref),
      actionLabel: "View your order",
      details,
    },
    links: { customerId: order.customerId, orderId: order.id },
  });
}

export async function notifyOrderShipped(order: OrderForNotification): Promise<NotifyResult> {
  const courierName = order.courierName ?? "our courier partner";
  const trackingNumber = order.trackingNumber ?? "will be shared soon";
  return sendNotification({
    event: "orderShipped",
    recipient: {
      name: order.contactName,
      email: order.contactEmail,
      whatsappNumber: order.contactWhatsapp,
      whatsappConsent: order.whatsappConsent,
    },
    variables: {
      customerName: firstName(order.contactName),
      orderRef: order.ref,
      courierName,
      trackingNumber,
    },
    extras: {
      reference: order.ref,
      ...(order.trackingUrl
        ? { actionUrl: order.trackingUrl, actionLabel: "Track your order" }
        : {}),
      details: [
        ["Reference", order.ref],
        ["Courier", courierName],
        ["Tracking", trackingNumber],
      ],
    },
    links: { customerId: order.customerId, orderId: order.id },
  });
}

export async function notifyBookingPaymentFailed(
  booking: BookingForNotification,
): Promise<NotifyResult> {
  const retryUrl = bookingPageUrl(booking.ref);
  return sendNotification({
    event: "paymentFailed",
    recipient: {
      name: booking.contactName,
      email: booking.contactEmail,
      whatsappNumber: booking.contactWhatsapp,
      whatsappConsent: booking.whatsappConsent,
    },
    variables: {
      customerName: firstName(booking.contactName),
      itemName: booking.consultationName,
      retryUrl,
    },
    extras: {
      reference: booking.ref,
      actionUrl: retryUrl,
      actionLabel: "Retry payment",
    },
    links: { customerId: booking.customerId, bookingId: booking.id },
  });
}

export async function notifyOrderPaymentFailed(order: OrderForNotification): Promise<NotifyResult> {
  const retryUrl = orderPageUrl(order.ref);
  return sendNotification({
    event: "paymentFailed",
    recipient: {
      name: order.contactName,
      email: order.contactEmail,
      whatsappNumber: order.contactWhatsapp,
      whatsappConsent: order.whatsappConsent,
    },
    variables: {
      customerName: firstName(order.contactName),
      itemName: `order ${order.ref}`,
      retryUrl,
    },
    extras: {
      reference: order.ref,
      actionUrl: retryUrl,
      actionLabel: "Retry payment",
    },
    links: { customerId: order.customerId, orderId: order.id },
  });
}
