import { describe, expect, it } from "vitest";
import type { Booking, Order, OrderItem } from "@prisma/client";
import { buildBookingInvoiceData, buildOrderInvoiceData } from "./invoice-data";

const business = {
  legalName: "Test Legal",
  tradeName: "Test Trade",
  address: {
    line1: "1 Main Road",
    line2: "",
    city: "Mumbai",
    state: "Maharashtra",
    postalCode: "400001",
    country: "India",
  },
  gst: { gstin: "27ABCDE1234F1Z5", stateCode: "27" },
  invoice: { footerNote: "Computer generated." },
};

function order(
  overrides: Partial<Order> = {},
  items: OrderItem[] = [],
): Order & { items: OrderItem[] } {
  return {
    id: "order-1",
    ref: "OD-1234-5678",
    status: "PAID",
    customerId: "customer-1",
    contactName: "Priya",
    contactEmail: "priya@example.com",
    contactWhatsapp: "919876543210",
    shippingName: "Priya",
    shippingLine1: "1 Main Road",
    shippingLine2: null,
    shippingCity: "Mumbai",
    shippingState: "Maharashtra",
    shippingStateCode: "27",
    shippingPostalCode: "400001",
    shippingCountry: "India",
    subtotalPaise: 89900,
    shippingFeePaise: 8000,
    totalPaise: 97900,
    totalTaxableValuePaise: 82966,
    totalGstPaise: 14934,
    isInterState: false,
    courierName: null,
    trackingNumber: null,
    trackingUrl: null,
    shippedAt: null,
    deliveredAt: null,
    paidAt: null,
    customerNote: null,
    adminNotes: null,
    consentAt: new Date(),
    whatsappConsent: true,
    consentVersion: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    items,
    ...overrides,
  };
}

describe("invoice data", () => {
  it("builds an intra-state order with item and shipping GST split", () => {
    const item = {
      id: "item-1",
      orderId: "order-1",
      productId: "product-1",
      productSlug: "product",
      name: "Copper Pyramid",
      type: "PHYSICAL",
      hsnCode: "123456",
      weightGrams: 100,
      quantity: 1,
      unitPricePaise: 89900,
      lineTotalPaise: 89900,
      taxableValuePaise: 76186,
      gstAmountPaise: 13714,
      gstRatePercent: 18,
    } as unknown as OrderItem;
    const data = buildOrderInvoiceData({
      order: order({}, [item]),
      number: "INV/26-27/00001",
      financialYear: "2026-27",
      issuedAt: new Date(),
      business,
      shippingGstRatePercent: 18,
    });
    expect(data.lines[0]).toMatchObject({
      taxableValuePaise: 76186,
      cgstPaise: 6857,
      sgstPaise: 6857,
    });
    expect(data.lines[1]).toMatchObject({
      taxableValuePaise: 6780,
      cgstPaise: 610,
      sgstPaise: 610,
    });
    expect(data.totals.grandTotalPaise).toBe(97900);
  });
  it("uses IGST for an inter-state order", () => {
    const item = {
      id: "item-1",
      orderId: "order-1",
      name: "Pyramid",
      type: "PHYSICAL",
      hsnCode: "123456",
      quantity: 1,
      unitPricePaise: 89900,
      lineTotalPaise: 89900,
      taxableValuePaise: 76186,
      gstAmountPaise: 13714,
      gstRatePercent: 18,
    } as unknown as OrderItem;
    const data = buildOrderInvoiceData({
      order: order({ isInterState: true, shippingState: "Karnataka", shippingStateCode: "29" }, [
        item,
      ]),
      number: "INV/26-27/00002",
      financialYear: "2026-27",
      issuedAt: new Date(),
      business,
      shippingGstRatePercent: 18,
    });
    expect(data.lines[0]?.igstPaise).toBe(13714);
  });
  it("sums odd GST splits exactly", () => {
    const item = {
      id: "item-1",
      orderId: "order-1",
      name: "Odd GST",
      type: "DIGITAL",
      hsnCode: "123456",
      quantity: 1,
      unitPricePaise: 1001,
      lineTotalPaise: 1001,
      taxableValuePaise: 848,
      gstAmountPaise: 153,
      gstRatePercent: 18,
    } as unknown as OrderItem;
    const data = buildOrderInvoiceData({
      order: order(
        {
          subtotalPaise: 1001,
          shippingFeePaise: 0,
          totalPaise: 1001,
          totalTaxableValuePaise: 848,
          totalGstPaise: 153,
        },
        [item],
      ),
      number: "INV/26-27/00003",
      financialYear: "2026-27",
      issuedAt: new Date(),
      business,
      shippingGstRatePercent: 18,
    });
    expect(data.totals.cgstPaise + data.totals.sgstPaise).toBe(153);
  });
  it("builds a booking line with the business place of supply by default", () => {
    const booking = {
      id: "booking-1",
      ref: "BK-1234-5678",
      status: "PAID",
      customerId: "customer-1",
      contactName: "Priya",
      contactEmail: "priya@example.com",
      contactWhatsapp: "919876543210",
      consultationId: "cons-1",
      consultationSlug: "reading",
      consultationName: "Birth Chart Reading",
      kind: "ASTROLOGY",
      mode: "PHONE",
      durationMinutes: 30,
      includesRecording: true,
      includesReport: true,
      question: "Question",
      details: {},
      floorPlanKey: null,
      amountPaise: 110000,
      taxableValuePaise: 93220,
      gstAmountPaise: 16780,
      gstRatePercent: 18,
      sacCode: "000000",
      isInterState: false,
      billingStateCode: null,
      consentAt: new Date(),
      whatsappConsent: true,
      consentVersion: null,
      scheduledAt: null,
      meetingLink: null,
      adminNotes: null,
      paidAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    } as unknown as Booking;
    const data = buildBookingInvoiceData({
      booking,
      number: "INV/26-27/00004",
      financialYear: "2026-27",
      issuedAt: new Date(),
      business,
    });
    expect(data.lines).toHaveLength(1);
    expect(data.lines[0]?.hsnOrSac).toBe("000000");
    expect(data.placeOfSupply).toEqual({ stateName: "Maharashtra", stateCode: "27" });
  });
});
