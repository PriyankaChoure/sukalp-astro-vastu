import { describe, expect, it } from "vitest";
import { categoryLabel, getDiscountPercent, titleCaseFromSlug } from "./product";

describe("product helpers", () => {
  it("calculates discounts only when the MRP is greater than the price", () => {
    expect(getDiscountPercent(89950, 119900)).toBe(25);
    expect(getDiscountPercent(10000, null)).toBeNull();
    expect(getDiscountPercent(10000, 10000)).toBeNull();
    expect(getDiscountPercent(10000, 9000)).toBeNull();
  });

  it("converts slugs to title case", () => {
    expect(titleCaseFromSlug("vastu-remedy-kits")).toBe("Vastu Remedy Kits");
  });

  it("uses configured category labels and falls back to the slug title", () => {
    expect(categoryLabel("pyramids")).toBe("Pyramids");
    expect(categoryLabel("vastu-remedy-kits")).toBe("Vastu Remedy Kits");
  });
});
