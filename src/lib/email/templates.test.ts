import { describe, expect, it } from "vitest";
import { buildSubject, escapeHtml, renderEmail, safeUrl } from "./templates";

describe("email templates", () => {
  it("renders every message event", () => {
    const events = [
      [
        "bookingPaymentConfirmed",
        { customerName: "Aarav", consultationName: "Birth Chart", bookingRef: "BK-ABCD-EFGH" },
      ],
      [
        "bookingScheduled",
        {
          customerName: "Aarav",
          consultationName: "Birth Chart",
          dateTime: "Tue, 2 Dec 2026, 10:00 AM IST",
          joiningDetails: "Join online",
        },
      ],
      [
        "consultationFilesReady",
        {
          customerName: "Aarav",
          consultationName: "Birth Chart",
          downloadUrl: "https://example.com/file",
          expiryDays: "7",
        },
      ],
      ["orderConfirmed", { customerName: "Aarav", orderRef: "OD-ABCD-EFGH", amount: "₹899" }],
      [
        "orderShipped",
        {
          customerName: "Aarav",
          orderRef: "OD-ABCD-EFGH",
          courierName: "Demo Courier",
          trackingNumber: "TRACK123",
        },
      ],
      [
        "paymentFailed",
        { customerName: "Aarav", itemName: "Birth Chart", retryUrl: "https://example.com/retry" },
      ],
      [
        "reminder24h",
        {
          customerName: "Aarav",
          consultationName: "Birth Chart",
          dateTime: "Tue, 2 Dec 2026, 10:00 AM IST",
          joiningDetails: "Join online",
        },
      ],
      [
        "reminder1h",
        {
          customerName: "Aarav",
          consultationName: "Birth Chart",
          dateTime: "Tue, 2 Dec 2026, 10:00 AM IST",
          joiningDetails: "Join online",
        },
      ],
    ] as const;
    for (const [event, variables] of events) {
      const rendered = renderEmail(event, variables as never, { reference: "REF-123" });
      expect(rendered.subject).toContain("REF-123");
      expect(rendered.html).toContain("<table");
      expect(rendered.text.length).toBeGreaterThan(20);
    }
  });

  it("replaces or removes references in subjects", () => {
    expect(buildSubject("bookingScheduled", "BK-ABCD-EFGH")).toBe(
      "Consultation scheduled (BK-ABCD-EFGH)",
    );
    expect(buildSubject("bookingScheduled")).toBe("Consultation scheduled");
  });

  it("escapes dynamic HTML and drops unsafe button URLs", () => {
    expect(escapeHtml("<script>alert('x')</script>").includes("&lt;script&gt;")).toBe(true);
    const rendered = renderEmail(
      "bookingPaymentConfirmed",
      { customerName: "<script>", consultationName: "Birth & Chart", bookingRef: "BK-1" },
      { actionUrl: "javascript:alert(1)", actionLabel: "Open" },
    );
    expect(rendered.html).not.toContain("javascript:");
    expect(rendered.html).toContain("&lt;script&gt;");
    expect(safeUrl("javascript:alert(1)")).toBeNull();
  });
});
