import { describe, expect, it } from "vitest";
import { normalizeCartItems, parseStoredCart } from "./cart";
import { orderSignature } from "@/lib/order-signature";

describe("cart validation", () => {
  it("merges duplicates, clamps quantities and limits lines", () => {
    const items = normalizeCartItems([
      { productId: "a", quantity: 6 },
      { productId: "a", quantity: 6 },
      { productId: "b", quantity: 0 },
    ]);
    expect(items).toEqual([
      { productId: "a", quantity: 10 },
      { productId: "b", quantity: 1 },
    ]);
  });
  it("rejects garbage stored carts", () => {
    expect(parseStoredCart(null)).toEqual([]);
    expect(parseStoredCart({ lines: "bad" })).toEqual([]);
  });
  it("makes order signatures independent of item order", () => {
    expect(
      orderSignature([
        { productId: "b", quantity: 2 },
        { productId: "a", quantity: 1 },
      ]),
    ).toBe(
      orderSignature([
        { productId: "a", quantity: 1 },
        { productId: "b", quantity: 2 },
      ]),
    );
  });
});
