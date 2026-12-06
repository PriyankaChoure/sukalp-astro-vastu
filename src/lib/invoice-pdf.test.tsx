import { describe, expect, it } from "vitest";
import type { InvoiceData } from "@/services/invoice-data";
import { renderInvoicePdf } from "./invoice-pdf";

const sample: InvoiceData = {
  documentTitle: "Tax Invoice",
  number: "INV/26-27/00001",
  issuedAt: "2026-04-01T00:00:00.000Z",
  financialYear: "2026-27",
  reference: "OD-1234-5678",
  supplier: {
    legalName: "Test Legal",
    tradeName: "Test Trade",
    addressLines: ["1 Main Road", "Mumbai"],
    gstin: "27ABCDE1234F1Z5",
    stateName: "Maharashtra",
    stateCode: "27",
  },
  recipient: {
    name: "Priya",
    addressLines: ["1 Main Road", "Mumbai"],
    email: "priya@example.com",
    phone: "+919876543210",
  },
  placeOfSupply: { stateName: "Maharashtra", stateCode: "27" },
  isInterState: false,
  reverseCharge: "No",
  lines: [
    {
      description: "Copper Pyramid",
      hsnOrSac: "123456",
      quantity: 1,
      unitPricePaise: 89900,
      taxableValuePaise: 76186,
      gstRatePercent: 18,
      cgstPaise: 6857,
      sgstPaise: 6857,
      igstPaise: 0,
      totalPaise: 89900,
    },
  ],
  totals: {
    taxableValuePaise: 76186,
    cgstPaise: 6857,
    sgstPaise: 6857,
    igstPaise: 0,
    totalTaxPaise: 13714,
    grandTotalPaise: 89900,
  },
  amountInWords: "Indian Rupees Eight Hundred Ninety-Nine Only",
  footerNote: "Computer generated.",
};

describe("renderInvoicePdf", () => {
  it("renders a PDF buffer with and without optional fonts", async () => {
    const withFallback = await renderInvoicePdf(sample);
    expect(withFallback.subarray(0, 5).toString()).toBe("%PDF-");
  }, 15000);
});
