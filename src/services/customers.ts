import "server-only";
import type { Customer } from "@prisma/client";
import { db } from "@/lib/db";
import { normalizeWhatsAppNumber } from "@/lib/phone";
import { pickCustomerMatch } from "@/lib/customer-match";

export type CustomerUpsertResult = {
  customer: Customer;
  matchedBy: "created" | "email" | "whatsapp" | "both";
  conflict: boolean;
};

/**
 * Call this before opening a transaction. It may perform a bounded retry after a
 * concurrent customer is created.
 */
export async function upsertCustomer(input: {
  name: string;
  email: string;
  whatsappNumber: string;
  whatsappOptIn: boolean;
}): Promise<CustomerUpsertResult> {
  const email = input.email.trim().toLowerCase();
  const whatsappNumber = normalizeWhatsAppNumber(input.whatsappNumber);
  if (!whatsappNumber) throw new Error("Invalid WhatsApp number");

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const byEmail = await db.customer.findUnique({ where: { email } });
    const byWhatsapp = await db.customer.findUnique({ where: { whatsappNumber } });
    const match = pickCustomerMatch(byEmail, byWhatsapp);

    if (match.customer) {
      let customer = match.customer;
      if (
        input.whatsappOptIn &&
        !customer.whatsappOptIn &&
        customer.whatsappNumber === whatsappNumber
      ) {
        customer = await db.customer.update({
          where: { id: customer.id },
          data: { whatsappOptIn: true, whatsappOptInAt: new Date() },
        });
      }
      return {
        customer,
        matchedBy: match.matchedBy as "email" | "whatsapp" | "both",
        conflict: match.conflict,
      };
    }

    try {
      const customer = await db.customer.create({
        data: {
          name: input.name,
          email,
          whatsappNumber,
          whatsappOptIn: input.whatsappOptIn,
          whatsappOptInAt: input.whatsappOptIn ? new Date() : null,
        },
      });
      return { customer, matchedBy: "created", conflict: false };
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

  const byEmail = await db.customer.findUnique({ where: { email } });
  const byWhatsapp = await db.customer.findUnique({ where: { whatsappNumber } });
  const match = pickCustomerMatch(byEmail, byWhatsapp);
  if (!match.customer)
    throw new Error("Customer was not created after a unique constraint conflict");
  return {
    customer: match.customer,
    matchedBy: match.matchedBy as "email" | "whatsapp" | "both",
    conflict: match.conflict,
  };
}
