import { describe, expect, it } from "vitest";
import { generateRef, isValidRef, normalizeRef } from "./ids";

describe("public references", () => {
  it("creates valid booking and order refs", () => {
    const booking = generateRef("booking");
    const order = generateRef("order");
    expect(booking).toMatch(
      /^BK-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/,
    );
    expect(order).toMatch(
      /^OD-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/,
    );
    expect(isValidRef("booking", booking)).toBe(true);
    expect(isValidRef("order", order)).toBe(true);
  });
  it("generates 2000 unique refs", () => {
    const refs = new Set<string>();
    for (let i = 0; i < 2000; i += 1) refs.add(generateRef("booking"));
    expect(refs.size).toBe(2000);
  });
  it("normalizes and rejects refs", () => {
    expect(normalizeRef("booking", "bk 7f3k9q2m")).toBe("BK-7F3K-9Q2M");
    expect(normalizeRef("booking", "BK-1111-1111")).toBeNull();
    expect(normalizeRef("order", "BK-7F3K9Q2M")).toBeNull();
  });
});
