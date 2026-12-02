import { describe, expect, it } from "vitest";
import { formatWhatsAppForDisplay, normalizeWhatsAppNumber } from "./phone";

describe("normalizeWhatsAppNumber", () => {
  it.each([
    "9876543210",
    "98765 43210",
    "+91 98765 43210",
    "098765 43210",
    "919876543210",
    "0091 98765 43210",
  ])("normalizes %s", (input) => expect(normalizeWhatsAppNumber(input)).toBe("919876543210"));
  it("normalizes another country", () => {
    expect(normalizeWhatsAppNumber("+1 (415) 555-2671")).toBe("14155552671");
  });
  it.each(["", "abc", "12345", "5876543210", "+91 12345 67890"])("rejects %s", (input) => {
    expect(normalizeWhatsAppNumber(input)).toBeNull();
  });
  it("formats Indian and international numbers", () => {
    expect(formatWhatsAppForDisplay("919876543210")).toBe("+91 98765 43210");
    expect(formatWhatsAppForDisplay("14155552671")).toBe("+14155552671");
  });
});
