import { business, shipping } from "@/config";
import { rupeesToPaise } from "@/lib/money";
import type { Consultation, Product } from "@/types/catalog";
import type { PricedCart, PricedLine } from "@/types/cart";

export interface PricingRules {
  businessStateCode: string;
  shippingFlatPaise: number;
  freeShippingAbovePaise: number;
  shippingGstRatePercent: number;
  pricesIncludeGst: boolean;
}

export function getPricingRules(): PricingRules {
  return {
    businessStateCode: business.gst.stateCode,
    shippingFlatPaise: rupeesToPaise(shipping.flatRateInr),
    freeShippingAbovePaise: rupeesToPaise(shipping.freeShippingAboveInr),
    shippingGstRatePercent: shipping.gstRatePercent,
    pricesIncludeGst: business.gst.pricesIncludeGst,
  };
}

export function splitGst(gstPaise: number, isInterState: boolean) {
  if (isInterState) return { cgstPaise: 0, sgstPaise: 0, igstPaise: gstPaise };
  return {
    cgstPaise: Math.floor(gstPaise / 2),
    sgstPaise: gstPaise - Math.floor(gstPaise / 2),
    igstPaise: 0,
  };
}

function extractTaxable(amountPaise: number, gstRatePercent: number): number {
  return Math.round((amountPaise * 100) / (100 + gstRatePercent));
}

export function priceConsultation(
  consultation: Pick<Consultation, "pricePaise" | "gstRatePercent">,
  billingStateCode: string | null = null,
  rules: PricingRules = getPricingRules(),
) {
  if (!rules.pricesIncludeGst) throw new Error("Exclusive GST pricing is not supported");
  const taxableValuePaise = extractTaxable(consultation.pricePaise, consultation.gstRatePercent);
  return {
    amountPaise: consultation.pricePaise,
    taxableValuePaise,
    gstAmountPaise: consultation.pricePaise - taxableValuePaise,
    gstRatePercent: consultation.gstRatePercent,
    isInterState: billingStateCode !== null && billingStateCode !== rules.businessStateCode,
  };
}

export function priceCart(
  items: { product: Product; quantity: number }[],
  shippingStateCode: string | null = null,
  rules: PricingRules = getPricingRules(),
): PricedCart {
  if (!rules.pricesIncludeGst) throw new Error("Exclusive GST pricing is not supported");

  const lines: PricedLine[] = items.map(({ product, quantity }) => {
    const lineTotalPaise = product.pricePaise * quantity;
    const taxableValuePaise = extractTaxable(lineTotalPaise, product.gstRatePercent);
    return {
      productId: product.id,
      slug: product.slug,
      name: product.name,
      type: product.type,
      hsnCode: product.hsnCode,
      weightGrams: product.weightGrams,
      quantity,
      unitPricePaise: product.pricePaise,
      lineTotalPaise,
      taxableValuePaise,
      gstAmountPaise: lineTotalPaise - taxableValuePaise,
      gstRatePercent: product.gstRatePercent,
    };
  });

  const subtotalPaise = lines.reduce((sum, line) => sum + line.lineTotalPaise, 0);
  const requiresShipping = items.some(({ product }) => product.type === "PHYSICAL");
  const freeShippingApplied =
    requiresShipping &&
    rules.freeShippingAbovePaise > 0 &&
    subtotalPaise >= rules.freeShippingAbovePaise;
  const shippingFeePaise = requiresShipping && !freeShippingApplied ? rules.shippingFlatPaise : 0;
  const shippingTaxableValuePaise = shippingFeePaise
    ? Math.round((shippingFeePaise * 100) / (100 + rules.shippingGstRatePercent))
    : 0;
  const shippingGstPaise = shippingFeePaise - shippingTaxableValuePaise;
  const totalPaise = subtotalPaise + shippingFeePaise;
  const totalTaxableValuePaise =
    lines.reduce((sum, line) => sum + line.taxableValuePaise, 0) + shippingTaxableValuePaise;
  const totalGstPaise =
    lines.reduce((sum, line) => sum + line.gstAmountPaise, 0) + shippingGstPaise;
  const amountToFreeShippingPaise =
    requiresShipping && rules.freeShippingAbovePaise > 0 && !freeShippingApplied
      ? rules.freeShippingAbovePaise - subtotalPaise
      : null;

  return {
    lines,
    subtotalPaise,
    shippingFeePaise,
    shippingTaxableValuePaise,
    shippingGstPaise,
    totalPaise,
    totalTaxableValuePaise,
    totalGstPaise,
    isInterState: shippingStateCode !== null && shippingStateCode !== rules.businessStateCode,
    requiresShipping,
    freeShippingApplied,
    amountToFreeShippingPaise,
  };
}
