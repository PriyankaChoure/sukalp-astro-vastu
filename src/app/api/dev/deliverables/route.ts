import { z } from "zod";
import { apiError, apiOk } from "@/lib/api";
import { db } from "@/lib/db";
import { addDeliverableFile } from "@/services/deliverables";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return apiError(404, "NOT_FOUND", "Not found");
  }
  const form = await request.formData();
  const parsed = z
    .object({
      bookingRef: z.string().min(1),
      kind: z.enum(["RECORDING", "REPORT_PDF", "OTHER"]),
      file: z.instanceof(File),
    })
    .safeParse({
      bookingRef: form.get("bookingRef"),
      kind: form.get("kind"),
      file: form.get("file"),
    });
  if (!parsed.success) return apiError(422, "VALIDATION_FAILED", "Invalid multipart data");
  const booking = await db.booking.findUnique({ where: { ref: parsed.data.bookingRef } });
  if (!booking) return apiError(404, "BOOKING_NOT_FOUND", "Booking not found");
  try {
    const file = parsed.data.file;
    const created = await addDeliverableFile({
      bookingId: booking.id,
      kind: parsed.data.kind,
      fileName: file.name,
      mimeType: file.type,
      body: Buffer.from(await file.arrayBuffer()),
    });
    return apiOk({ id: created.id, fileName: created.fileName });
  } catch (error) {
    return apiError(400, "FILE_REJECTED", error instanceof Error ? error.message : "File rejected");
  }
}
