import { describe, expect, it } from "vitest";
import { checkoutInputSchema } from "./checkout";

const valid = {
  items: [{ productId: "p1", quantity: 1 }],
  contact: { name: "Priya Choure", email: "test@example.com", whatsappNumber: "+919876543210" },
  shipping: {
    name: "Priya Choure",
    line1: "123 Main Road",
    line2: "",
    city: "Nagpur",
    stateCode: "27",
    postalCode: "440001",
  },
  customerNote: "",
  consent: { acceptPolicies: true, whatsappConsent: true },
  turnstileToken: "token",
  website: "",
};

describe("checkout validation", () => {
  it("accepts valid and normalized input", () => {
    const result = checkoutInputSchema.safeParse(valid);
    expect(result.success).toBe(true);
  });
  it("rejects missing items or consent", () => {
    expect(
      checkoutInputSchema.safeParse({
        ...valid,
        items: [],
        consent: { acceptPolicies: false, whatsappConsent: false },
      }).success,
    ).toBe(false);
  });
  it("rejects bad state, PIN and long note", () => {
    expect(
      checkoutInputSchema.safeParse({ ...valid, shipping: { ...valid.shipping, stateCode: "99" } })
        .success,
    ).toBe(false);
    expect(
      checkoutInputSchema.safeParse({ ...valid, shipping: { ...valid.shipping, postalCode: "12" } })
        .success,
    ).toBe(false);
    expect(checkoutInputSchema.safeParse({ ...valid, customerNote: "x".repeat(301) }).success).toBe(
      false,
    );
  });
  it("allows a filled honeypot to pass schema validation", () => {
    expect(checkoutInputSchema.safeParse({ ...valid, website: "spam" }).success).toBe(true);
  });
});
