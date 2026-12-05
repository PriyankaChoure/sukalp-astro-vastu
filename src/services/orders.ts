import "server-only";
import type { Customer } from "@prisma/client";
import { legalSettings } from "@/config/legal";
import { db } from "@/lib/db";
import { generateRef } from "@/lib/ids";
import { orderSignature } from "@/lib/order-signature";
import { getStateName, isValidStateCode } from "@/lib/india-states";
import type { CartQuote } from "@/types/cart";
import type { CustomerContact, ShippingAddress } from "@/lib/validation/contact";

export async function createOrderFromQuote(input: {
  customer: Customer;
  contact: CustomerContact;
  shipping: ShippingAddress;
  customerNote: string;
  whatsappConsent: boolean;
  quote: CartQuote;
}) {
  const { customer, shipping, customerNote, whatsappConsent, quote } = input;
  const now = new Date();
  const signature = orderSignature(quote.cart.lines);
  const cutoff = new Date(now.getTime() - 30 * 60 * 1000);

  const candidates = await db.order.findMany({
    where: {
      customerId: customer.id,
      status: "PENDING_PAYMENT",
      totalPaise: quote.cart.totalPaise,
      createdAt: { gte: cutoff },
      shippingLine1: shipping.line1,
      shippingPostalCode: shipping.postalCode,
    },
    include: { items: true },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  const reusable = candidates.find((order) => orderSignature(order.items) === signature);
  if (reusable) return { order: reusable, reused: true };

  const stateName = isValidStateCode(shipping.stateCode) ? getStateName(shipping.stateCode) : "";
  const data = {
    status: "PENDING_PAYMENT" as const,
    customerId: customer.id,
    contactName: input.contact.name,
    contactEmail: input.contact.email,
    contactWhatsapp: input.contact.whatsappNumber,
    shippingName: shipping.name,
    shippingLine1: shipping.line1,
    shippingLine2: shipping.line2 ?? null,
    shippingCity: shipping.city,
    shippingState: stateName,
    shippingStateCode: shipping.stateCode,
    shippingPostalCode: shipping.postalCode,
    subtotalPaise: quote.cart.subtotalPaise,
    shippingFeePaise: quote.cart.shippingFeePaise,
    totalPaise: quote.cart.totalPaise,
    totalTaxableValuePaise: quote.cart.totalTaxableValuePaise,
    totalGstPaise: quote.cart.totalGstPaise,
    isInterState: quote.cart.isInterState,
    customerNote: customerNote || null,
    consentAt: now,
    whatsappConsent,
    consentVersion: legalSettings.lastUpdated,
  };

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const order = await db.order.create({
        data: {
          ...data,
          ref: generateRef("order"),
          items: {
            create: quote.cart.lines.map((line) => ({
              productId: line.productId,
              productSlug: line.slug,
              name: line.name,
              type: line.type,
              hsnCode: line.hsnCode,
              weightGrams: line.weightGrams,
              quantity: line.quantity,
              unitPricePaise: line.unitPricePaise,
              lineTotalPaise: line.lineTotalPaise,
              taxableValuePaise: line.taxableValuePaise,
              gstAmountPaise: line.gstAmountPaise,
              gstRatePercent: line.gstRatePercent,
            })),
          },
        },
        include: { items: true },
      });
      return { order, reused: false };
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
  throw new Error("Could not allocate a unique order reference");
}
