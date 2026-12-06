import "server-only";
import { randomBytes } from "node:crypto";
import type { FileKind } from "@prisma/client";
import { shipping, routes } from "@/config";
import { db } from "@/lib/db";
import { absoluteUrl } from "@/lib/urls";
import { generateOpaqueToken, hashToken } from "@/lib/tokens";
import { safeFileName, checkDownloadLink } from "@/lib/download-rules";
import { getStorage } from "@/lib/storage";
import { notifyFilesReady } from "./notification-events";

function validateFile(fileName: string, mimeType: string, sizeBytes: number) {
  if (!(shipping.digitalDelivery.allowedMimeTypes as readonly string[]).includes(mimeType)) {
    throw new Error("Unsupported file type");
  }
  if (
    !Number.isInteger(sizeBytes) ||
    sizeBytes < 0 ||
    sizeBytes > shipping.digitalDelivery.maxFileSizeBytes
  ) {
    throw new Error("File exceeds the allowed size");
  }
  return safeFileName(fileName);
}

export async function addDeliverableFile(input: {
  bookingId: string;
  kind: FileKind;
  fileName: string;
  mimeType: string;
  body: Buffer;
}) {
  const fileName = validateFile(input.fileName, input.mimeType, input.body.length);
  const key = `deliverables/${input.bookingId}/${randomBytes(12).toString("hex")}-${fileName}`;
  await getStorage().put(key, input.body, input.mimeType);
  return db.deliverableFile.create({
    data: {
      bookingId: input.bookingId,
      kind: input.kind,
      fileName,
      storageKey: key,
      mimeType: input.mimeType,
      sizeBytes: input.body.length,
    },
  });
}

export async function createUploadTarget(input: {
  bookingId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}) {
  const fileName = validateFile(input.fileName, input.mimeType, input.sizeBytes);
  const key = `deliverables/${input.bookingId}/${randomBytes(12).toString("hex")}-${fileName}`;
  const uploadUrl = await getStorage().createUploadUrl(key, {
    contentType: input.mimeType,
    expiresInSeconds: 900,
  });
  return { key, uploadUrl };
}

export async function registerUploadedFile(input: {
  bookingId: string;
  key: string;
  kind: FileKind;
  fileName: string;
  mimeType: string;
}) {
  if (!input.key.startsWith(`deliverables/${input.bookingId}/`) || input.key.includes("..")) {
    throw new Error("Unsafe deliverable storage key");
  }
  const head = await getStorage().head(input.key);
  if (!head) throw new Error("Uploaded file not found");
  const fileName = validateFile(input.fileName, input.mimeType, head.size);
  return db.deliverableFile.create({
    data: {
      bookingId: input.bookingId,
      kind: input.kind,
      fileName,
      storageKey: input.key,
      mimeType: input.mimeType,
      sizeBytes: head.size,
    },
  });
}

export async function deliverBookingFiles(bookingId: string) {
  const files = await db.deliverableFile.findMany({ where: { bookingId } });
  if (files.length === 0) throw new Error("No deliverable files");
  await db.downloadLink.updateMany({
    where: { bookingId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  const token = generateOpaqueToken();
  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + shipping.digitalDelivery.linkExpiryDays * 24 * 60 * 60 * 1000,
  );
  await db.downloadLink.create({
    data: {
      bookingId,
      tokenHash: hashToken(token),
      expiresAt,
      maxDownloads: shipping.digitalDelivery.maxDownloadsPerLink,
      downloadCount: 0,
    },
  });
  await db.deliverableFile.updateMany({
    where: { bookingId },
    data: { deliveredAt: now },
  });
  const booking = await db.booking.findUnique({ where: { id: bookingId } });
  if (!booking) throw new Error("Booking not found");
  const notify = await notifyFilesReady(
    booking,
    absoluteUrl(routes.download(token)),
    shipping.digitalDelivery.linkExpiryDays,
  );
  return { downloadUrl: absoluteUrl(routes.download(token)), expiresAt, notify };
}

export async function revokeDownloadLinks(bookingId: string) {
  await db.downloadLink.updateMany({
    where: { bookingId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function lookupDownloadLink(token: string) {
  const link = await db.downloadLink.findUnique({
    where: { tokenHash: hashToken(token) },
    include: {
      booking: true,
    },
  });
  if (!link) return { status: "invalid" as const };
  const files = await db.deliverableFile.findMany({
    where: { bookingId: link.bookingId },
  });
  return {
    status: checkDownloadLink(link),
    link,
    booking: link.booking,
    files,
  };
}

export async function consumeDownload(linkId: string, now = new Date()) {
  const link = await db.downloadLink.findUnique({ where: { id: linkId } });
  if (!link) return false;
  const result = await db.downloadLink.updateMany({
    where: {
      id: linkId,
      revokedAt: null,
      expiresAt: { gt: now },
      downloadCount: { lt: link.maxDownloads },
    },
    data: { downloadCount: { increment: 1 } },
  });
  return result.count === 1;
}
