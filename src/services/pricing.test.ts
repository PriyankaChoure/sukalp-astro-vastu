import { describe, expect, it } from "vitest";
import type { Product } from "@/types/catalog";
import { priceCart, priceConsultation, splitGst, type PricingRules } from "./pricing";

const rules: PricingRules = {
  businessStateCode: "27",
  shippingFlatPaise: 8000,
  freeShippingAbovePaise: 150000,
  shippingGstRatePercent: 18,
  pricesIncludeGst: true,
};

function product(overrides: Partial<Product> = {}): Product {
  return {
    id: "p1",
    slug: "product",
    name: "Product",
    shortDescription: "Description",
    description: "Description",
    highlights: [],
    category: "pyramids",
    type: "PHYSICAL",
    pricePaise: 89900,
    mrpPaise: null,
    gstRatePercent: 18,
    hsnCode: "1234",
    weightGrams: 100,
    images: ["/images/placeholder.svg"],
    image: "/images/placeholder.svg",
    inStock: true,
    featured: false,
    sortOrder: 1,
    ...overrides,
  };
}

describe("priceCart", () => {
  it("calculates inclusive GST and shipping", () => {
    const cart = priceCart([{ product: product(), quantity: 1 }], "27", rules);
    expect(cart.lines[0]).toMatchObject({ taxableValuePaise: 76186, gstAmountPaise: 13714 });
    expect(cart).toMatchObject({
      subtotalPaise: 89900,
      shippingFeePaise: 8000,
      shippingTaxableValuePaise: 6780,
      shippingGstPaise: 1220,
      totalPaise: 97900,
      totalTaxableValuePaise: 82966,
      totalGstPaise: 14934,
      amountToFreeShippingPaise: 60100,
      isInterState: false,
    });
  });
  it("applies free shipping exactly at the threshold", () => {
    const cart = priceCart(
      [{ product: product({ pricePaise: 150000 }), quantity: 1 }],
      "27",
      rules,
    );
    expect(cart.shippingFeePaise).toBe(0);
    expect(cart.freeShippingApplied).toBe(true);
    expect(cart.amountToFreeShippingPaise).toBeNull();
  });
  it("extracts 5 percent tax", () => {
    const cart = priceCart(
      [{ product: product({ gstRatePercent: 5, pricePaise: 10500 }), quantity: 1 }],
      "27",
      rules,
    );
    expect(cart.lines[0]).toMatchObject({ taxableValuePaise: 10000, gstAmountPaise: 500 });
  });
  it("handles digital-only, empty, interstate and exclusive pricing", () => {
    expect(
      priceCart([{ product: product({ type: "DIGITAL" }), quantity: 1 }], "27", rules)
        .requiresShipping,
    ).toBe(false);
    expect(priceCart([], "27", rules).totalPaise).toBe(0);
    expect(priceCart([{ product: product(), quantity: 1 }], "29", rules).isInterState).toBe(true);
    expect(() => priceCart([], "27", { ...rules, pricesIncludeGst: false })).toThrow(
      /not supported/i,
    );
  });
});

describe("splitGst", () => {
  it("splits intrastate and interstate GST", () => {
    expect(splitGst(1001, false)).toEqual({ cgstPaise: 500, sgstPaise: 501, igstPaise: 0 });
    expect(splitGst(1001, true)).toEqual({ cgstPaise: 0, sgstPaise: 0, igstPaise: 1001 });
  });

  describe("priceConsultation", () => {
    const consultation = { pricePaise: 110000, gstRatePercent: 18 };

    it("extracts inclusive GST", () => {
      expect(priceConsultation(consultation, "27", rules)).toMatchObject({
        taxableValuePaise: 93220,
        gstAmountPaise: 16780,
        isInterState: false,
      });
    });
    it("marks only different valid states interstate", () => {
      expect(priceConsultation(consultation, "29", rules).isInterState).toBe(true);
      expect(priceConsultation(consultation, null, rules).isInterState).toBe(false);
    });
    it("throws for exclusive GST", () => {
      expect(() =>
        priceConsultation(consultation, "27", { ...rules, pricesIncludeGst: false }),
      ).toThrow(/not supported/i);
    });
  });
});
