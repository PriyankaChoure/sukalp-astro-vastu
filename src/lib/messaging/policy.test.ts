import { describe, expect, it } from "vitest";
import { shouldAttemptWhatsApp, shouldSendEmail } from "./policy";

describe("messaging policy", () => {
  it("attempts WhatsApp only with consent and a valid number", () => {
    expect(shouldAttemptWhatsApp({ whatsappConsent: true, numberIsValid: true })).toBe(true);
    expect(shouldAttemptWhatsApp({ whatsappConsent: false, numberIsValid: true })).toBe(false);
    expect(shouldAttemptWhatsApp({ whatsappConsent: true, numberIsValid: false })).toBe(false);
  });

  it("always emails configured events and fallbacks", () => {
    expect(
      shouldSendEmail({
        event: "bookingPaymentConfirmed",
        attemptedWhatsApp: true,
        whatsappSucceeded: true,
      }),
    ).toBe(true);
    expect(
      shouldSendEmail({
        event: "paymentFailed",
        attemptedWhatsApp: true,
        whatsappSucceeded: false,
      }),
    ).toBe(true);
    expect(
      shouldSendEmail({
        event: "paymentFailed",
        attemptedWhatsApp: false,
        whatsappSucceeded: false,
      }),
    ).toBe(true);
  });
});
