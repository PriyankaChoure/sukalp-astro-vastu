import { describe, expect, it } from "vitest";
import { createConfigProductRepository } from "@/repositories/products";
import type { ProductConfig } from "@/lib/validation/catalog";
import { buildCartQuote } from "./cart-quote";

const fixture = (
  id: string,
  overrides: { inStock?: boolean; active?: boolean },
): ProductConfig => ({
  id,
  slug: id,
  name: `Product ${id}`,
  shortDescription: "A valid product description",
  description: "A valid product description",
  highlights: [],
  category: "pyramids",
  type: "PHYSICAL",
  priceInr: 899,
  gstRatePercent: 18,
  hsnCode: "1234",
  weightGrams: 100,
  images: ["/images/placeholder.svg"],
  featured: false,
  sortOrder: 1,
  inStock: overrides.inStock ?? true,
  active: overrides.active ?? true,
});

describe("buildCartQuote", () => {
  it("reports issues and ignores extra input prices", async () => {
    const inStock = fixture("in", {});
    const out = fixture("out", { inStock: false });
    const inactive = fixture("inactive", { active: false });
    const repository = createConfigProductRepository([inStock, out, inactive]);
    const quote = await buildCartQuote(
      [
        { productId: "in", quantity: 1, price: 1 } as { productId: string; quantity: number },
        { productId: "out", quantity: 1 },
        { productId: "inactive", quantity: 1 },
        { productId: "missing", quantity: 1 },
      ],
      "27",
      repository,
    );
    expect(quote.cart.lines).toHaveLength(1);
    expect(quote.cart.lines[0]?.unitPricePaise).toBe(89900);
    expect(quote.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ productId: "out", code: "OUT_OF_STOCK" }),
        expect.objectContaining({ productId: "inactive", code: "UNAVAILABLE" }),
        expect.objectContaining({ productId: "missing", code: "UNAVAILABLE" }),
      ]),
    );
  });
});
