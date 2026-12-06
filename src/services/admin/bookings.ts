import "server-only";
import { db } from "@/lib/db";
import { canTransitionBooking } from "@/lib/admin/rules";
import { notifyBookingScheduled } from "@/services/notification-events";
import type { NotifyResult } from "@/lib/messaging/types";
import { recordAudit } from "./audit";

export async function scheduleBooking(input: {
  bookingId: string;
  scheduledAt: Date;
  meetingLink?: string;
  adminNotes?: string;
  notify: boolean;
}): Promise<{
  ok: boolean;
  booking?: Awaited<ReturnType<typeof db.booking.findUnique>>;
  notify?: NotifyResult;
}> {
  if (input.scheduledAt.getTime() <= Date.now()) return { ok: false };
  const result = await db.booking.updateMany({
    where: { id: input.bookingId, status: { in: ["PAID", "SCHEDULED"] } },
    data: {
      scheduledAt: input.scheduledAt,
      meetingLink: input.meetingLink?.trim() || null,
      adminNotes: input.adminNotes?.trim() || null,
      status: "SCHEDULED",
    },
  });
  if (result.count !== 1) return { ok: false };
  const booking = await db.booking.findUnique({ where: { id: input.bookingId } });
  if (!booking) return { ok: false };
  await recordAudit({
    action: "schedule_booking",
    entityType: "Booking",
    entityId: input.bookingId,
    details: { scheduledAt: input.scheduledAt.toISOString(), notify: input.notify },
  });
  return {
    ok: true,
    booking,
    ...(input.notify ? { notify: await notifyBookingScheduled(booking) } : {}),
  };
}

export async function setBookingStatus(bookingId: string, to: "COMPLETED" | "CANCELLED") {
  const booking = await db.booking.findUnique({
    where: { id: bookingId },
    select: { status: true },
  });
  if (!booking || !canTransitionBooking(booking.status, to)) return { ok: false };
  const result = await db.booking.updateMany({
    where: { id: bookingId, status: booking.status },
    data: { status: to },
  });
  if (result.count !== 1) return { ok: false };
  await recordAudit({
    action: `booking_${to.toLowerCase()}`,
    entityType: "Booking",
    entityId: bookingId,
  });
  return { ok: true };
}

export async function saveBookingNotes(bookingId: string, adminNotes: string) {
  const result = await db.booking.updateMany({
    where: { id: bookingId },
    data: { adminNotes: adminNotes.trim() || null },
  });
  if (result.count === 1)
    await recordAudit({
      action: "booking_notes_saved",
      entityType: "Booking",
      entityId: bookingId,
    });
  return { ok: result.count === 1 };
}
