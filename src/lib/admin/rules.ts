import type { BookingStatus, OrderStatus } from "@prisma/client";

export function canTransitionBooking(from: BookingStatus, to: BookingStatus): boolean {
  if (from === "PENDING_PAYMENT") return to === "CANCELLED" || to === "EXPIRED";
  if (from === "PAID") return to === "SCHEDULED" || to === "COMPLETED" || to === "CANCELLED";
  if (from === "SCHEDULED") return to === "SCHEDULED" || to === "COMPLETED" || to === "CANCELLED";
  return false;
}

export function canTransitionOrder(from: OrderStatus, to: OrderStatus): boolean {
  if (from === "PENDING_PAYMENT") return to === "CANCELLED" || to === "EXPIRED";
  if (from === "PAID") return to === "SHIPPED" || to === "CANCELLED";
  if (from === "SHIPPED") return to === "SHIPPED" || to === "DELIVERED";
  return false;
}

export function parseIstDateTimeLocal(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const [datePart, timePart] = value.split("T");
  if (!datePart || !timePart) return null;
  const dateParts = datePart.split("-");
  const timeParts = timePart.split(":");
  if (dateParts.length !== 3 || timeParts.length !== 2) return null;
  const year = Number(dateParts[0]);
  const month = Number(dateParts[1]);
  const day = Number(dateParts[2]);
  const hour = Number(timeParts[0]);
  const minute = Number(timeParts[1]);
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59) return null;
  const utc = new Date(Date.UTC(year, month - 1, day, hour - 5, minute - 30));
  const shifted = new Date(utc.getTime() + 330 * 60 * 1000);
  if (
    shifted.getUTCFullYear() !== year ||
    shifted.getUTCMonth() !== month - 1 ||
    shifted.getUTCDate() !== day ||
    shifted.getUTCHours() !== hour ||
    shifted.getUTCMinutes() !== minute
  )
    return null;
  return utc;
}

export function toIstDateTimeLocal(date: Date): string {
  const shifted = new Date(date.getTime() + 330 * 60 * 1000);
  const iso = shifted.toISOString();
  return `${iso.slice(0, 10)}T${iso.slice(11, 16)}`;
}

export function isHttpUrl(value: string, options: { httpsOnly: boolean }): boolean {
  if (!value || value.length > 300) return false;
  try {
    const url = new URL(value);
    if (options.httpsOnly) return url.protocol === "https:";
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function isValidCourierName(value: string): boolean {
  return value.trim().length >= 1 && value.trim().length <= 60;
}

export function isValidTrackingNumber(value: string): boolean {
  return (
    value.trim().length >= 1 && value.trim().length <= 60 && /^[A-Za-z0-9 /-]+$/.test(value.trim())
  );
}

export function canAnonymiseCustomer(input: { openBookings: number; openOrders: number }): {
  ok: boolean;
  reason?: string;
} {
  if (input.openBookings > 0) return { ok: false, reason: "Customer has open bookings" };
  if (input.openOrders > 0) return { ok: false, reason: "Customer has open orders" };
  return { ok: true };
}
