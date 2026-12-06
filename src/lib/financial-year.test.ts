import { describe, expect, it } from "vitest";
import { financialYearFor, formatInvoiceNumber } from "./financial-year";

describe("financialYearFor", () => {
  it("uses the Indian financial year", () => {
    expect(financialYearFor(new Date("2026-03-31T10:00Z")).label).toBe("2025-26");
    expect(financialYearFor(new Date("2026-04-01T00:00Z")).short).toBe("26-27");
    expect(financialYearFor(new Date("2026-03-31T20:00Z")).label).toBe("2026-27");
  });
});

describe("formatInvoiceNumber", () => {
  it("formats and enforces the length", () => {
    expect(formatInvoiceNumber({ prefix: "INV", short: "26-27", sequence: 1, padding: 5 })).toBe(
      "INV/26-27/00001",
    );
    expect(() =>
      formatInvoiceNumber({ prefix: "VERY-LONG-PREFIX", short: "26-27", sequence: 1, padding: 5 }),
    ).toThrow(/16 characters/);
  });
});
