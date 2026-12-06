import "server-only";
import type { Prisma } from "@prisma/client";
import { business, shipping } from "@/config";
import { db } from "@/lib/db";
import { financialYearFor, formatInvoiceNumber } from "@/lib/financial-year";
import { renderInvoicePdf } from "@/lib/invoice-pdf";
import { getStorage } from "@/lib/storage";
import { buildBookingInvoiceData, buildOrderInvoiceData, type InvoiceData } from "./invoice-data";

export type InvoiceTarget = { type: "booking" | "order"; id: string };

function paidBookingStatus(status: string) {
  return status === "PAID" || status === "SCHEDULED" || status === "COMPLETED";
}
function paidOrderStatus(status: string) {
  return status === "PAID" || status === "SHIPPED" || status === "DELIVERED";
}

export async function issueInvoice(target: InvoiceTarget) {
  if (target.type === "booking") {
    const existing = await db.invoice.findUnique({ where: { bookingId: target.id } });
    if (existing) return existing;
  } else {
    const existing = await db.invoice.findUnique({ where: { orderId: target.id } });
    if (existing) return existing;
  }

  const now = new Date();
  const year = financialYearFor(now);
  if (target.type === "booking") {
    const booking = await db.booking.findUnique({ where: { id: target.id } });
    if (!booking) throw new Error("Booking not found");
    if (!paidBookingStatus(booking.status)) throw new Error("Booking is not paid");
    const numberResult = await db.$transaction(async (tx) => {
      await tx.invoiceSequence.upsert({
        where: { financialYear: year.label },
        create: { financialYear: year.label, lastNumber: 1 },
        update: { lastNumber: { increment: 1 } },
      });
      const sequence = await tx.invoiceSequence.findUniqueOrThrow({
        where: { financialYear: year.label },
      });
      const number = formatInvoiceNumber({
        prefix: business.invoice.prefix,
        short: year.short,
        sequence: sequence.lastNumber,
        padding: business.invoice.numberPadding,
      });
      const data = buildBookingInvoiceData({
        booking,
        number,
        financialYear: year.label,
        issuedAt: now,
        business,
      });
      try {
        return await tx.invoice.create({
          data: {
            number,
            financialYear: year.label,
            bookingId: booking.id,
            snapshot: data as unknown as Prisma.InputJsonValue,
            issuedAt: now,
          },
        });
      } catch (error) {
        if (
          typeof error === "object" &&
          error !== null &&
          "code" in error &&
          error.code === "P2002"
        ) {
          const existing = await tx.invoice.findUnique({ where: { bookingId: booking.id } });
          if (existing) return existing;
        }
        throw error;
      }
    });
    return numberResult;
  }

  const order = await db.order.findUnique({
    where: { id: target.id },
    include: { items: true },
  });
  if (!order) throw new Error("Order not found");
  if (!paidOrderStatus(order.status)) throw new Error("Order is not paid");
  return db.$transaction(async (tx) => {
    await tx.invoiceSequence.upsert({
      where: { financialYear: year.label },
      create: { financialYear: year.label, lastNumber: 1 },
      update: { lastNumber: { increment: 1 } },
    });
    const sequence = await tx.invoiceSequence.findUniqueOrThrow({
      where: { financialYear: year.label },
    });
    const number = formatInvoiceNumber({
      prefix: business.invoice.prefix,
      short: year.short,
      sequence: sequence.lastNumber,
      padding: business.invoice.numberPadding,
    });
    const data = buildOrderInvoiceData({
      order,
      number,
      financialYear: year.label,
      issuedAt: now,
      business,
      shippingGstRatePercent: shipping.gstRatePercent,
    });
    try {
      return await tx.invoice.create({
        data: {
          number,
          financialYear: year.label,
          orderId: order.id,
          snapshot: data as unknown as Prisma.InputJsonValue,
          issuedAt: now,
        },
      });
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "P2002"
      ) {
        const existing = await tx.invoice.findUnique({ where: { orderId: order.id } });
        if (existing) return existing;
      }
      throw error;
    }
  });
}

export async function storeInvoicePdf(invoice: { id: string; snapshot: Prisma.JsonValue | null }) {
  try {
    if (!invoice.snapshot) return;
    const data = invoice.snapshot as unknown as InvoiceData;
    const pdf = await renderInvoicePdf(data);
    const key = `invoices/${invoice.id}.pdf`;
    await getStorage().put(key, pdf, "application/pdf");
    await db.invoice.update({ where: { id: invoice.id }, data: { pdfStorageKey: key } });
  } catch (error) {
    console.error("Invoice PDF storage failed", error);
  }
}

export async function ensureInvoicePdf(
  target: InvoiceTarget,
): Promise<{ invoice: NonNullable<Awaited<ReturnType<typeof issueInvoice>>>; pdf: Buffer }> {
  const invoice = await issueInvoice(target);
  if (invoice.snapshot) {
    if (invoice.pdfStorageKey) {
      const stored = await getStorage().read(invoice.pdfStorageKey);
      if (stored) return { invoice, pdf: stored.body };
    }
    const data = invoice.snapshot as unknown as InvoiceData;
    const pdf = await renderInvoicePdf(data);
    try {
      const key = `invoices/${invoice.id}.pdf`;
      await getStorage().put(key, pdf, "application/pdf");
      await db.invoice.update({ where: { id: invoice.id }, data: { pdfStorageKey: key } });
    } catch (error) {
      console.error("Invoice PDF storage failed", error);
    }
    return { invoice, pdf };
  }
  throw new Error("Invoice snapshot is missing");
}

export async function issueInvoiceSafely(target: InvoiceTarget) {
  try {
    const invoice = await issueInvoice(target);
    await storeInvoicePdf(invoice);
  } catch (error) {
    console.error("Invoice issuance failed", error);
  }
}
