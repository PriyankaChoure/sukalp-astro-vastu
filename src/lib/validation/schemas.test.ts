import { describe, expect, it } from "vitest";
import { astrologyDetailsSchema, vastuDetailsSchema } from "./booking-details";
import {
  cleanText,
  honeypotSchema,
  isHoneypotTripped,
  mustAccept,
  personNameSchema,
} from "./common";
import { consentSchema, customerContactSchema, shippingAddressSchema } from "./contact";

describe("validation schemas", () => {
  it("cleans contact text and validates names and accents", () => {
    expect(cleanText("  Hello\u0000  world\r\nnext\tline  ")).toBe("Hello world next line");
    expect(
      customerContactSchema.parse({
        name: "  Aarav  Sharma ",
        email: "  AARAV@Example.COM ",
        whatsappNumber: "+91 98765 43210",
      }),
    ).toEqual({ name: "Aarav Sharma", email: "aarav@example.com", whatsappNumber: "919876543210" });
    expect(personNameSchema.safeParse("Renée O'Connor").success).toBe(true);
    expect(personNameSchema.safeParse("राम शर्मा").success).toBe(true);
  });

  it("returns readable rejection messages", () => {
    const result = customerContactSchema.safeParse({
      name: "A",
      email: "bad",
      whatsappNumber: "12345",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.message.includes("at least"))).toBe(true);
      expect(
        result.error.issues.some((issue) => issue.message === "Enter a valid email address"),
      ).toBe(true);
      expect(
        result.error.issues.some(
          (issue) => issue.message === "Enter a valid WhatsApp number with country code",
        ),
      ).toBe(true);
    }
  });

  it("rejects email containing a newline", () => {
    expect(
      customerContactSchema.safeParse({
        name: "Aarav Sharma",
        email: "aarav\n@example.com",
        whatsappNumber: "9876543210",
      }).success,
    ).toBe(false);
  });

  it("defaults consent and requires policy acceptance", () => {
    expect(consentSchema.parse({ acceptPolicies: true })).toEqual({
      acceptPolicies: true,
      whatsappConsent: false,
    });
    expect(consentSchema.safeParse({ acceptPolicies: false }).success).toBe(false);
    expect(mustAccept("Required").safeParse(true).success).toBe(true);
  });

  it("validates shipping state and PIN code", () => {
    expect(
      shippingAddressSchema.parse({
        name: "Aarav Sharma",
        line1: "12 Main Road",
        city: "Pune",
        stateCode: "27",
        postalCode: "411001",
      }).stateCode,
    ).toBe("27");
    expect(
      shippingAddressSchema.safeParse({
        name: "Aarav Sharma",
        line1: "12 Main Road",
        city: "Pune",
        stateCode: "99",
        postalCode: "012345",
      }).success,
    ).toBe(false);
  });

  it("validates astrology real and permitted dates", () => {
    expect(
      astrologyDetailsSchema.safeParse({
        type: "ASTROLOGY",
        dateOfBirth: "1990-02-30",
        timeOfBirth: "10:30",
        placeOfBirth: "Pune",
      }).success,
    ).toBe(false);
    expect(
      astrologyDetailsSchema.safeParse({
        type: "ASTROLOGY",
        dateOfBirth: "1850-01-01",
        timeOfBirth: "10:30",
        placeOfBirth: "Pune",
      }).success,
    ).toBe(false);
    expect(
      astrologyDetailsSchema.safeParse({
        type: "ASTROLOGY",
        dateOfBirth: "2999-01-01",
        timeOfBirth: "10:30",
        placeOfBirth: "Pune",
      }).success,
    ).toBe(false);
    expect(
      astrologyDetailsSchema.safeParse({
        type: "ASTROLOGY",
        dateOfBirth: "1990-02-28",
        timeOfBirth: "23:59",
        placeOfBirth: "Pune",
      }).success,
    ).toBe(true);
  });

  it("validates vastu enums", () => {
    expect(
      vastuDetailsSchema.safeParse({
        type: "VASTU",
        propertyType: "HOUSE",
        city: "Pune",
        facing: "NE",
      }).success,
    ).toBe(true);
    expect(
      vastuDetailsSchema.safeParse({
        type: "VASTU",
        propertyType: "CAR",
        city: "Pune",
      }).success,
    ).toBe(false);
  });

  it("cleans multiline text and detects honeypots", () => {
    expect(cleanText("  one  \n\n\n two\tthree  ", { multiline: true })).toBe("one\n\ntwo three");
    expect(honeypotSchema.safeParse(undefined).success).toBe(true);
    expect(isHoneypotTripped("")).toBe(false);
    expect(isHoneypotTripped(" filled ")).toBe(true);
  });
});
