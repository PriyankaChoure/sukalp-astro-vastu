import "server-only";
import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";
import { adminSettings } from "@/config/admin";
import { canAnonymiseCustomer } from "@/lib/admin/rules";
import { getStorage } from "@/lib/storage";
import { revokeDownloadLinks } from "@/services/deliverables";
import { recordAudit } from "./audit";

export async function saveCustomerNotes(customerId: string, notes: string) {
  const result = await db.customer.updateMany({
    where: { id: customerId },
    data: { notes: notes.trim() || null },
  });
  if (result.count === 1)
    await recordAudit({
      action: "customer_notes_saved",
      entityType: "Customer",
      entityId: customerId,
    });
  return { ok: result.count === 1 };
}

export async function anonymiseCustomer(customerId: string, confirmPhrase: string) {
  if (confirmPhrase !== adminSettings.anonymiseConfirmPhrase)
    return { ok: false, reason: "Confirmation phrase does not match" };
  const openCounts = await Promise.all([
    db.booking.count({ where: { customerId, status: { in: ["PAID", "SCHEDULED"] } } }),
    db.order.count({ where: { customerId, status: { in: ["PAID", "SHIPPED"] } } }),
  ]);
  const check = canAnonymiseCustomer({ openBookings: openCounts[0], openOrders: openCounts[1] });
  if (!check.ok) return { ok: false, reason: check.reason };

  await db.$transaction(async (tx) => {
    await tx.customer.update({
      where: { id: customerId },
      data: {
        name: "Anonymised customer",
        email: `anonymised-${customerId}@invalid.local`,
        whatsappNumber: `deleted-${customerId}`,
        whatsappOptIn: false,
        notes: null,
      },
    });
    await tx.booking.updateMany({
      where: { customerId },
      data: {
        contactName: "Anonymised customer",
        contactEmail: `anonymised-${customerId}@invalid.local`,
        contactWhatsapp: `deleted-${customerId}`,
        question: "[removed]",
        details: { removed: true },
        floorPlanKey: null,
        meetingLink: null,
        adminNotes: null,
      },
    });
    await tx.order.updateMany({
      where: { customerId },
      data: {
        contactName: "Anonymised customer",
        contactEmail: `anonymised-${customerId}@invalid.local`,
        contactWhatsapp: `deleted-${customerId}`,
        shippingName: "Anonymised",
        shippingLine1: "[removed]",
        shippingLine2: null,
        shippingCity: "[removed]",
        shippingPostalCode: "[removed]",
        customerNote: null,
        adminNotes: null,
      },
    });
    await tx.notificationLog.updateMany({
      where: { customerId },
      data: { recipient: "[removed]", payload: Prisma.JsonNull },
    });
  });

  const files = await db.deliverableFile.findMany({ where: { booking: { customerId } } });
  await Promise.all(
    files.map(async (file) => {
      try {
        await getStorage().delete(file.storageKey);
      } catch {}
    }),
  );
  await db.deliverableFile.deleteMany({ where: { id: { in: files.map((file) => file.id) } } });
  const bookingIds = (
    await db.booking.findMany({ where: { customerId }, select: { id: true } })
  ).map((item) => item.id);
  await Promise.all(bookingIds.map(revokeDownloadLinks));
  await recordAudit({
    action: "customer_anonymised",
    entityType: "Customer",
    entityId: customerId,
  });
  return { ok: true };
}
