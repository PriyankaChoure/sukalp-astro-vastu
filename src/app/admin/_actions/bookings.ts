"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { isHttpUrl, parseIstDateTimeLocal } from "@/lib/admin/rules";
import { scheduleBooking, setBookingStatus, saveBookingNotes } from "@/services/admin/bookings";
import {
  createUploadTarget,
  registerUploadedFile,
  deliverBookingFiles,
} from "@/services/deliverables";
import { db } from "@/lib/db";
import { recordAudit } from "@/services/admin/audit";

type ActionState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
  data?: unknown;
};
const scheduleSchema = z.object({
  bookingId: z.string().min(1),
  scheduledAt: z.string(),
  meetingLink: z.string().max(300).optional().or(z.literal("")),
  adminNotes: z.string().max(5000).optional(),
  notify: z.enum(["true", "false"]).optional(),
});

export async function scheduleBookingAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const parsed = scheduleSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    return {
      ok: false,
      message: "Please check the form",
      fieldErrors: { scheduledAt: "Valid date and time required" },
    };
  const date = parseIstDateTimeLocal(parsed.data.scheduledAt);
  if (!date) return { ok: false, message: "Invalid date and time" };
  if (parsed.data.meetingLink && !isHttpUrl(parsed.data.meetingLink, { httpsOnly: true }))
    return {
      ok: false,
      message: "Meeting link must be a valid HTTPS URL",
      fieldErrors: { meetingLink: "HTTPS URL required" },
    };
  const result = await scheduleBooking({
    bookingId: parsed.data.bookingId,
    scheduledAt: date,
    meetingLink: parsed.data.meetingLink || undefined,
    adminNotes: parsed.data.adminNotes,
    notify: parsed.data.notify === "true",
  });
  revalidatePath("/admin/bookings");
  revalidatePath(`/admin/bookings/${parsed.data.bookingId}`);
  return result.ok
    ? { ok: true, message: "Booking scheduled" }
    : { ok: false, message: "Booking could not be scheduled" };
}

export async function bookingStatusAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const bookingId = String(formData.get("bookingId") ?? "");
  const to = String(formData.get("to") ?? "");
  if (!bookingId || (to !== "COMPLETED" && to !== "CANCELLED"))
    return { ok: false, message: "Invalid status" };
  const result = await setBookingStatus(bookingId, to);
  revalidatePath("/admin/bookings");
  revalidatePath(`/admin/bookings/${bookingId}`);
  return result.ok
    ? { ok: true, message: `Booking marked ${to.toLowerCase()}` }
    : { ok: false, message: "Status transition not allowed" };
}

export async function bookingNotesAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const bookingId = String(formData.get("bookingId") ?? "");
  const result = await saveBookingNotes(
    bookingId,
    String(formData.get("adminNotes") ?? "").slice(0, 5000),
  );
  revalidatePath(`/admin/bookings/${bookingId}`);
  return result.ok
    ? { ok: true, message: "Notes saved" }
    : { ok: false, message: "Unable to save notes" };
}

export async function prepareUploadAction(input: {
  bookingId: string;
  kind: "RECORDING" | "REPORT_PDF" | "OTHER";
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}) {
  await requireAdmin();
  if (!input.bookingId || input.sizeBytes < 0) throw new Error("Invalid upload");
  const target = await createUploadTarget(input);
  await recordAudit({
    action: "deliverable_upload_prepared",
    entityType: "Booking",
    entityId: input.bookingId,
    details: { kind: input.kind, fileName: input.fileName, sizeBytes: input.sizeBytes },
  });
  return target;
}

export async function finalizeUploadAction(input: {
  bookingId: string;
  key: string;
  kind: "RECORDING" | "REPORT_PDF" | "OTHER";
  fileName: string;
  mimeType: string;
}) {
  await requireAdmin();
  const file = await registerUploadedFile(input);
  await recordAudit({
    action: "deliverable_uploaded",
    entityType: "Booking",
    entityId: input.bookingId,
    details: { fileId: file.id, kind: input.kind },
  });
  revalidatePath(`/admin/bookings/${input.bookingId}`);
  return { ok: true, file };
}

export async function deleteFileAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const fileId = String(formData.get("fileId") ?? "");
  const bookingId = String(formData.get("bookingId") ?? "");
  const file = await db.deliverableFile.findUnique({ where: { id: fileId } });
  if (!file || file.bookingId !== bookingId) return { ok: false, message: "File not found" };
  await import("@/lib/storage").then(async ({ getStorage }) =>
    getStorage().delete(file.storageKey),
  );
  await db.deliverableFile.delete({ where: { id: fileId } });
  await recordAudit({
    action: "deliverable_deleted",
    entityType: "Booking",
    entityId: bookingId,
    details: { fileId },
  });
  revalidatePath(`/admin/bookings/${bookingId}`);
  return { ok: true, message: "File deleted" };
}

export async function deliverFilesAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const bookingId = String(formData.get("bookingId") ?? "");
  try {
    const result = await deliverBookingFiles(bookingId);
    await recordAudit({
      action: "deliverable_files_sent",
      entityType: "Booking",
      entityId: bookingId,
    });
    revalidatePath(`/admin/bookings/${bookingId}`);
    return {
      ok: true,
      message: "Files sent to customer",
      data: { downloadUrl: result.downloadUrl },
    };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Unable to deliver files",
    };
  }
}
