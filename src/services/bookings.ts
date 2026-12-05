import "server-only";
import type { Booking, Customer, Prisma } from "@prisma/client";
import { legalSettings } from "@/config";
import { db } from "@/lib/db";
import { generateRef } from "@/lib/ids";
import { isValidStateCode } from "@/lib/india-states";
import type { Consultation } from "@/types/catalog";
import type { BookingInput } from "@/lib/validation/booking";
import { priceConsultation } from "./pricing";

export async function createBookingFromInput(input: {
  customer: Customer;
  consultation: Consultation;
  input: BookingInput;
}): Promise<{ booking: Booking; reused: boolean }> {
  const billingStateCode =
    input.input.billingStateCode && isValidStateCode(input.input.billingStateCode)
      ? input.input.billingStateCode
      : null;
  const pricing = priceConsultation(input.consultation, billingStateCode);
  const cutoff = new Date(Date.now() - 30 * 60 * 1000);

  const reusable = await db.booking.findFirst({
    where: {
      customerId: input.customer.id,
      consultationId: input.consultation.id,
      status: "PENDING_PAYMENT",
      amountPaise: pricing.amountPaise,
      createdAt: { gte: cutoff },
    },
    orderBy: { createdAt: "desc" },
  });

  if (reusable) {
    const booking = await db.booking.update({
      where: { id: reusable.id },
      data: {
        contactName: input.input.contact.name,
        contactEmail: input.input.contact.email,
        contactWhatsapp: input.input.contact.whatsappNumber,
        question: input.input.question,
        details: input.input.details as unknown as Prisma.InputJsonValue,
        billingStateCode,
        isInterState: pricing.isInterState,
        consentAt: new Date(),
        whatsappConsent: input.input.consent.whatsappConsent,
        consentVersion: legalSettings.lastUpdated,
      },
    });
    return { booking, reused: true };
  }

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const booking = await db.booking.create({
        data: {
          ref: generateRef("booking"),
          status: "PENDING_PAYMENT",
          customerId: input.customer.id,
          contactName: input.input.contact.name,
          contactEmail: input.input.contact.email,
          contactWhatsapp: input.input.contact.whatsappNumber,
          consultationId: input.consultation.id,
          consultationSlug: input.consultation.slug,
          consultationName: input.consultation.name,
          kind: input.consultation.kind,
          mode: input.consultation.mode,
          durationMinutes: input.consultation.durationMinutes,
          includesRecording: input.consultation.deliverables.recording,
          includesReport: input.consultation.deliverables.pdfReport,
          question: input.input.question,
          details: input.input.details as unknown as Prisma.InputJsonValue,
          amountPaise: pricing.amountPaise,
          taxableValuePaise: pricing.taxableValuePaise,
          gstAmountPaise: pricing.gstAmountPaise,
          gstRatePercent: pricing.gstRatePercent,
          sacCode: input.consultation.sacCode,
          isInterState: pricing.isInterState,
          billingStateCode,
          consentAt: new Date(),
          whatsappConsent: input.input.consent.whatsappConsent,
          consentVersion: legalSettings.lastUpdated,
        },
      });
      return { booking, reused: false };
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "P2002"
      ) {
        continue;
      }
      throw error;
    }
  }
  throw new Error("Booking reference generation failed after retries");
}
