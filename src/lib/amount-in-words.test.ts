import { describe, expect, it } from "vitest";
import { amountInWords } from "./amount-in-words";

describe("amountInWords", () => {
  it("formats Indian amounts", () => {
    expect(amountInWords(0)).toBe("Indian Rupees Zero Only");
    expect(amountInWords(100)).toContain("One");
    expect(amountInWords(9900)).toContain("Ninety-Nine");
    expect(amountInWords(110000)).toContain("One Thousand One Hundred");
    expect(amountInWords(12345600)).toContain("One Lakh Twenty-Three Thousand");
    expect(amountInWords(1000000000)).toContain("One Crore");
  });
  it("formats paise and rejects invalid values", () => {
    expect(amountInWords(110050)).toBe(
      "Indian Rupees One Thousand One Hundred and Fifty Paise Only",
    );
    expect(() => amountInWords(-100)).toThrow();
    expect(() => amountInWords(1.5)).toThrow();
  });
});
