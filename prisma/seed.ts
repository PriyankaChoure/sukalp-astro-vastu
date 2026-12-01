import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const seedTimestamp = new Date("2025-01-15T12:00:00.000Z");
const bookingRef = "BK-SAMPLE01";
const orderRef = "OD-SAMPLE01";
const bookingPaymentOrderId = "order_sample_booking01";
const orderPaymentOrderId = "order_sample_order01";
const orderItemId = "order_item_sample_copper_vastu_pyramid";

function assertSafeTarget(): void {
  const databaseUrl = process.env.DATABASE_URL ?? "";
  const isLocalDatabase = /@(localhost|127\.0\.0\.1)[:/]/.test(databaseUrl);
  if (!isLocalDatabase && process.env.SEED_ALLOW_REMOTE !== "1") {
    throw new Error("Refusing to seed a non-local database...");
  }
}

async function main(): Promise<void> {
  try {
    assertSafeTarget();

    const customer = await prisma.customer.upsert({
      where: { email: "sample.customer@example.com" },
      update: {
        name: "Sample Customer",
        whatsappNumber: "919000000001",
        whatsappOptIn: true,
        whatsappOptInAt: seedTimestamp,
      },
      create: {
        name: "Sample Customer",
        email: "sample.customer@example.com",
        whatsappNumber: "919000000001",
        whatsappOptIn: true,
        whatsappOptInAt: seedTimestamp,
      },
    });

    const bookingFields = {
      status: "PAID" as const,
      contactName: customer.name,
      contactEmail: customer.email,
      contactWhatsapp: customer.whatsappNumber,
      consultationId: "cons_astro_birth_chart",
      consultationSlug: "astro-birth-chart",
      consultationName: "Astrology Birth Chart Consultation",
      kind: "ASTROLOGY" as const,
      mode: "PHONE" as const,
      durationMinutes: 45,
      question: "Sample question for an astrology consultation.",
      details: {
        type: "ASTROLOGY",
        dateOfBirth: "1990-01-15",
        timeOfBirth: "12:00",
        placeOfBirth: "Mumbai, India",
      },
      amountPaise: 110000,
      taxableValuePaise: 93220,
      gstAmountPaise: 16780,
      gstRatePercent: 18,
      sacCode: "000000",
      consentAt: seedTimestamp,
      whatsappConsent: true,
      consentVersion: "sample-v1",
      paidAt: seedTimestamp,
    };

    const booking = await prisma.booking.upsert({
      where: { ref: bookingRef },
      update: {
        ...bookingFields,
        customer: { connect: { id: customer.id } },
        payments: {
          connectOrCreate: [
            {
              where: { razorpayOrderId: bookingPaymentOrderId },
              create: {
                purpose: "BOOKING",
                status: "CAPTURED",
                amountPaise: 110000,
                razorpayOrderId: bookingPaymentOrderId,
                capturedAt: seedTimestamp,
              },
            },
          ],
        },
      },
      create: {
        ref: bookingRef,
        ...bookingFields,
        customer: { connect: { id: customer.id } },
        payments: {
          create: [
            {
              purpose: "BOOKING",
              status: "CAPTURED",
              amountPaise: 110000,
              razorpayOrderId: bookingPaymentOrderId,
              capturedAt: seedTimestamp,
            },
          ],
        },
      },
    });

    const itemFields = {
      productId: "prod_copper_vastu_pyramid",
      productSlug: "copper-vastu-pyramid",
      name: "Copper Vastu Pyramid",
      type: "PHYSICAL" as const,
      hsnCode: "000000",
      quantity: 1,
      unitPricePaise: 89900,
      lineTotalPaise: 89900,
      taxableValuePaise: 76186,
      gstAmountPaise: 13714,
      gstRatePercent: 18,
    };

    const orderFields = {
      status: "PAID" as const,
      contactName: customer.name,
      contactEmail: customer.email,
      contactWhatsapp: customer.whatsappNumber,
      shippingName: customer.name,
      shippingLine1: "1 Sample Road",
      shippingCity: "Mumbai",
      shippingState: "Maharashtra",
      shippingStateCode: "27",
      shippingPostalCode: "400001",
      shippingCountry: "India",
      subtotalPaise: 89900,
      shippingFeePaise: 8000,
      totalPaise: 97900,
      totalTaxableValuePaise: 82966,
      totalGstPaise: 14934,
      isInterState: false,
      consentAt: seedTimestamp,
      whatsappConsent: true,
      consentVersion: "sample-v1",
      paidAt: seedTimestamp,
    };

    const order = await prisma.order.upsert({
      where: { ref: orderRef },
      update: {
        ...orderFields,
        customer: { connect: { id: customer.id } },
        items: {
          upsert: [
            {
              where: { id: orderItemId },
              create: { id: orderItemId, ...itemFields },
              update: itemFields,
            },
          ],
        },
        payments: {
          connectOrCreate: [
            {
              where: { razorpayOrderId: orderPaymentOrderId },
              create: {
                purpose: "ORDER",
                status: "CAPTURED",
                amountPaise: 97900,
                razorpayOrderId: orderPaymentOrderId,
                capturedAt: seedTimestamp,
              },
            },
          ],
        },
      },
      create: {
        ref: orderRef,
        ...orderFields,
        customer: { connect: { id: customer.id } },
        items: { create: [{ id: orderItemId, ...itemFields }] },
        payments: {
          create: [
            {
              purpose: "ORDER",
              status: "CAPTURED",
              amountPaise: 97900,
              razorpayOrderId: orderPaymentOrderId,
              capturedAt: seedTimestamp,
            },
          ],
        },
      },
    });

    await prisma.notificationLog.upsert({
      where: { id: "notification_sample_booking_payment_confirmed" },
      update: {
        event: "bookingPaymentConfirmed",
        channel: "WHATSAPP",
        status: "SENT",
        recipient: customer.whatsappNumber,
        customer: { connect: { id: customer.id } },
        booking: { connect: { id: booking.id } },
      },
      create: {
        id: "notification_sample_booking_payment_confirmed",
        event: "bookingPaymentConfirmed",
        channel: "WHATSAPP",
        status: "SENT",
        recipient: customer.whatsappNumber,
        customer: { connect: { id: customer.id } },
        booking: { connect: { id: booking.id } },
      },
    });

    console.log(
      `Seed complete: 1 customer, booking ${booking.ref}, order ${order.ref}, and 1 notification log.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("Seed failed:", error);
  process.exitCode = 1;
});
