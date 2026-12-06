import type { Booking, Order, OrderItem } from "@prisma/client";
import { getStateName } from "@/lib/india-states";
import { isValidStateCode } from "@/lib/india-states";
import { amountInWords } from "@/lib/amount-in-words";
import { splitGst } from "./pricing";

export interface InvoiceLine {
  description: string;
  hsnOrSac: string;
  quantity: number;
  unitPricePaise: number;
  taxableValuePaise: number;
  gstRatePercent: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  totalPaise: number;
}

export interface InvoiceData {
  documentTitle: "Tax Invoice";
  number: string;
  issuedAt: string;
  financialYear: string;
  reference: string;
  supplier: {
    legalName: string;
    tradeName: string;
    addressLines: string[];
    gstin: string;
    stateName: string;
    stateCode: string;
  };
  recipient: { name: string; addressLines: string[]; email: string; phone: string | null };
  placeOfSupply: { stateName: string; stateCode: string };
  isInterState: boolean;
  reverseCharge: "No";
  lines: InvoiceLine[];
  totals: {
    taxableValuePaise: number;
    cgstPaise: number;
    sgstPaise: number;
    igstPaise: number;
    totalTaxPaise: number;
    grandTotalPaise: number;
  };
  amountInWords: string;
  footerNote: string;
}

type BusinessConfig = {
  legalName: string;
  tradeName: string;
  address: {
    line1: string;
    line2: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  gst: { gstin: string; stateCode: string };
  invoice: { footerNote: string };
};

function supplier(business: BusinessConfig) {
  const addressLines = [
    business.address.line1,
    business.address.line2,
    `${business.address.city}, ${business.address.state} ${business.address.postalCode}`,
    business.address.country,
  ].filter((line) => line.trim().length > 0);
  return {
    legalName: business.legalName,
    tradeName: business.tradeName,
    addressLines,
    gstin: business.gst.gstin,
    stateName: business.address.state,
    stateCode: business.gst.stateCode,
  };
}

function totals(lines: InvoiceLine[], grandTotalPaise: number) {
  const taxableValuePaise = lines.reduce((sum, line) => sum + line.taxableValuePaise, 0);
  const cgstPaise = lines.reduce((sum, line) => sum + line.cgstPaise, 0);
  const sgstPaise = lines.reduce((sum, line) => sum + line.sgstPaise, 0);
  const igstPaise = lines.reduce((sum, line) => sum + line.igstPaise, 0);
  return {
    taxableValuePaise,
    cgstPaise,
    sgstPaise,
    igstPaise,
    totalTaxPaise: cgstPaise + sgstPaise + igstPaise,
    grandTotalPaise,
  };
}

export function buildOrderInvoiceData(input: {
  order: Order & { items: OrderItem[] };
  number: string;
  financialYear: string;
  issuedAt: Date;
  business: BusinessConfig;
  shippingGstRatePercent: number;
}): InvoiceData {
  const { order } = input;
  const isInterState = order.isInterState;
  const lines: InvoiceLine[] = order.items.map((item) => {
    const split = splitGst(item.gstAmountPaise, isInterState);
    return {
      description: item.name,
      hsnOrSac: item.hsnCode,
      quantity: item.quantity,
      unitPricePaise: item.unitPricePaise,
      taxableValuePaise: item.taxableValuePaise,
      gstRatePercent: Number(item.gstRatePercent),
      cgstPaise: split.cgstPaise,
      sgstPaise: split.sgstPaise,
      igstPaise: split.igstPaise,
      totalPaise: item.lineTotalPaise,
    };
  });
  if (order.shippingFeePaise > 0) {
    const itemTaxable = order.items.reduce((sum, item) => sum + item.taxableValuePaise, 0);
    const itemGst = order.items.reduce((sum, item) => sum + item.gstAmountPaise, 0);
    const gstAmountPaise = order.totalGstPaise - itemGst;
    const split = splitGst(gstAmountPaise, isInterState);
    lines.push({
      description: "Shipping charges",
      hsnOrSac: "-",
      quantity: 1,
      unitPricePaise: order.shippingFeePaise,
      taxableValuePaise: order.totalTaxableValuePaise - itemTaxable,
      gstRatePercent: input.shippingGstRatePercent,
      cgstPaise: split.cgstPaise,
      sgstPaise: split.sgstPaise,
      igstPaise: split.igstPaise,
      totalPaise: order.shippingFeePaise,
    });
  }
  const grandTotalPaise = lines.reduce((sum, line) => sum + line.totalPaise, 0);
  if (grandTotalPaise !== order.totalPaise) {
    console.error("Order invoice grand total differs from order snapshot", {
      reference: order.ref,
      expected: order.totalPaise,
      actual: grandTotalPaise,
    });
  }
  return {
    documentTitle: "Tax Invoice",
    number: input.number,
    issuedAt: input.issuedAt.toISOString(),
    financialYear: input.financialYear,
    reference: order.ref,
    supplier: supplier(input.business),
    recipient: {
      name: order.shippingName,
      addressLines: [
        order.shippingLine1,
        order.shippingLine2 ?? "",
        `${order.shippingCity}, ${order.shippingState} ${order.shippingPostalCode}`,
        order.shippingCountry,
      ].filter((line) => line.trim().length > 0),
      email: order.contactEmail,
      phone: order.contactWhatsapp ? `+${order.contactWhatsapp}` : null,
    },
    placeOfSupply: { stateName: order.shippingState, stateCode: order.shippingStateCode },
    isInterState,
    reverseCharge: "No",
    lines,
    totals: totals(lines, grandTotalPaise),
    amountInWords: amountInWords(grandTotalPaise),
    footerNote: input.business.invoice.footerNote,
  };
}

export function buildBookingInvoiceData(input: {
  booking: Booking;
  number: string;
  financialYear: string;
  issuedAt: Date;
  business: BusinessConfig;
}): InvoiceData {
  const { booking } = input;
  const isInterState = booking.isInterState;
  const split = splitGst(booking.gstAmountPaise, isInterState);
  const line: InvoiceLine = {
    description: booking.consultationName,
    hsnOrSac: booking.sacCode,
    quantity: 1,
    unitPricePaise: booking.amountPaise,
    taxableValuePaise: booking.taxableValuePaise,
    gstRatePercent: Number(booking.gstRatePercent),
    cgstPaise: split.cgstPaise,
    sgstPaise: split.sgstPaise,
    igstPaise: split.igstPaise,
    totalPaise: booking.amountPaise,
  };
  if (booking.amountPaise !== line.totalPaise) {
    console.error("Booking invoice grand total differs from booking snapshot", {
      reference: booking.ref,
      expected: booking.amountPaise,
      actual: line.totalPaise,
    });
  }
  const supplierData = supplier(input.business);
  const place =
    booking.billingStateCode && isValidStateCode(booking.billingStateCode)
      ? {
          stateName: getStateName(booking.billingStateCode),
          stateCode: booking.billingStateCode,
        }
      : { stateName: supplierData.stateName, stateCode: supplierData.stateCode };
  return {
    documentTitle: "Tax Invoice",
    number: input.number,
    issuedAt: input.issuedAt.toISOString(),
    financialYear: input.financialYear,
    reference: booking.ref,
    supplier: supplierData,
    recipient: {
      name: booking.contactName,
      addressLines: [],
      email: booking.contactEmail,
      phone: booking.contactWhatsapp ? `+${booking.contactWhatsapp}` : null,
    },
    placeOfSupply: place,
    isInterState,
    reverseCharge: "No",
    lines: [line],
    totals: totals([line], booking.amountPaise),
    amountInWords: amountInWords(booking.amountPaise),
    footerNote: input.business.invoice.footerNote,
  };
}
