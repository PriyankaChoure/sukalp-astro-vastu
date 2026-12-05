import type { Product } from "./catalog";

export interface PricedLine {
  productId: string;
  slug: string;
  name: string;
  type: Product["type"];
  hsnCode: string;
  weightGrams: number | null;
  quantity: number;
  unitPricePaise: number;
  lineTotalPaise: number;
  taxableValuePaise: number;
  gstAmountPaise: number;
  gstRatePercent: number;
}

export interface PricedCart {
  lines: PricedLine[];
  subtotalPaise: number;
  shippingFeePaise: number;
  shippingTaxableValuePaise: number;
  shippingGstPaise: number;
  totalPaise: number;
  totalTaxableValuePaise: number;
  totalGstPaise: number;
  isInterState: boolean;
  requiresShipping: boolean;
  freeShippingApplied: boolean;
  amountToFreeShippingPaise: number | null;
}

export type QuoteLine = PricedLine & { image: string };
export type QuoteCart = Omit<PricedCart, "lines"> & { lines: QuoteLine[] };

export type CartIssueCode = "UNAVAILABLE" | "OUT_OF_STOCK";
export interface CartIssue {
  productId: string;
  code: CartIssueCode;
  name: string | null;
}
export interface CartQuote {
  cart: QuoteCart;
  issues: CartIssue[];
}
