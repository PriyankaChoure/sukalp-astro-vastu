import { describe, expect, it } from "vitest";
import { bookingInputSchema } from "./booking";

function base(overrides: Record<string, unknown> = {}) {
  return {
    consultationId: "cons-1",
    contact: {
      name: "Priya Sharma",
      email: "PRIYA@EXAMPLE.COM",
      whatsappNumber: "98765 43210",
    },
    details: {
      type: "ASTROLOGY",
      dateOfBirth: "1990-01-01",
      timeOfBirth: "10:30",
      placeOfBirth: "Indore",
    },
    question: "Please explain my career prospects.",
    billingStateCode: "27",
    consent: { acceptPolicies: true, whatsappConsent: true },
    website: "",
    ...overrides,
  };
}

describe("bookingInputSchema", () => {
  it("normalises astrology and Vastu inputs", () => {
    const astrology = bookingInputSchema.parse(base());
    expect(astrology.contact.email).toBe("priya@example.com");
    expect(astrology.contact.whatsappNumber).toBe("919876543210");

    const vastu = bookingInputSchema.parse(
      base({
        details: {
          type: "VASTU",
          propertyType: "HOUSE",
          city: "Indore",
          address: undefined,
          facing: undefined,
        },
      }),
    );
    expect(vastu.details).toMatchObject({ type: "VASTU", propertyType: "HOUSE", city: "Indore" });
  });

  it("rejects invalid booking fields", () => {
    expect(
      bookingInputSchema.safeParse(
        base({ consent: { acceptPolicies: false, whatsappConsent: true } }),
      ).success,
    ).toBe(false);
    expect(
      bookingInputSchema.safeParse(
        base({
          details: {
            type: "ASTROLOGY",
            dateOfBirth: "2999-01-01",
            timeOfBirth: "10:30",
            placeOfBirth: "Indore",
          },
        }),
      ).success,
    ).toBe(false);
    expect(
      bookingInputSchema.safeParse(
        base({
          details: {
            type: "ASTROLOGY",
            dateOfBirth: "1990-01-01",
            timeOfBirth: "25:00",
            placeOfBirth: "Indore",
          },
        }),
      ).success,
    ).toBe(false);
    expect(
      bookingInputSchema.safeParse(
        base({
          details: {
            type: "ASTROLOGY",
            dateOfBirth: "1990-01-01",
            timeOfBirth: "10:30",
            placeOfBirth: "A",
          },
        }),
      ).success,
    ).toBe(false);
    expect(bookingInputSchema.safeParse(base({ question: "Short" })).success).toBe(false);
    expect(
      bookingInputSchema.safeParse(
        base({ details: { type: "VASTU", propertyType: "CAR", city: "Indore" } }),
      ).success,
    ).toBe(false);
    expect(bookingInputSchema.safeParse(base({ billingStateCode: "99" })).success).toBe(false);
  });

  it("accepts empty billing state and a filled honeypot", () => {
    expect(
      bookingInputSchema.safeParse(base({ billingStateCode: "", website: "spam" })).success,
    ).toBe(true);
  });
});
