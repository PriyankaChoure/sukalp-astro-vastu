import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { buildTemplatePayload, sanitizeTemplateParam } from "./payload";
import { verifyMetaSignature } from "./signature";
import { extractStatusUpdates, mapWhatsAppStatus } from "./status";

describe("WhatsApp helpers", () => {
  it("sanitizes template parameters", () => {
    expect(sanitizeTemplateParam("  Hello\r\n  world\t")).toBe("Hello world");
    expect(sanitizeTemplateParam("   ")).toBe("-");
  });

  it("builds template parameters in configured order", () => {
    const payload = buildTemplatePayload("bookingPaymentConfirmed", "919876543210", {
      customerName: "Aarav",
      consultationName: "Birth Chart",
      bookingRef: "BK-ABCD-EFGH",
    });
    expect(payload.template.components[0]?.parameters.map((item) => item.text)).toEqual([
      "Aarav",
      "Birth Chart",
      "BK-ABCD-EFGH",
    ]);
  });

  it("verifies Meta signatures", () => {
    const body = '{"entry":[]}';
    const secret = "test-secret";
    const signature = `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`;
    expect(verifyMetaSignature(body, signature, secret)).toBe(true);
    expect(verifyMetaSignature(body, signature, "wrong-secret")).toBe(false);
    expect(verifyMetaSignature(`${body}x`, signature, secret)).toBe(false);
    expect(verifyMetaSignature(body, null, secret)).toBe(false);
    expect(verifyMetaSignature(body, "sha256=not-hex", secret)).toBe(false);
  });

  it("maps WhatsApp statuses", () => {
    expect(mapWhatsAppStatus("sent")).toBe("SENT");
    expect(mapWhatsAppStatus("delivered")).toBe("DELIVERED");
    expect(mapWhatsAppStatus("read")).toBe("DELIVERED");
    expect(mapWhatsAppStatus("failed")).toBe("FAILED");
    expect(mapWhatsAppStatus("unknown")).toBeNull();
  });

  it("extracts status updates and failed error text", () => {
    const payload = {
      entry: [
        {
          changes: [
            {
              value: {
                statuses: [
                  { id: "wamid.sent", status: "sent" },
                  {
                    id: "wamid.failed",
                    status: "failed",
                    errors: [{ code: 131026, title: "Message undeliverable" }],
                  },
                  { id: "wamid.unknown", status: "pending" },
                ],
              },
            },
          ],
        },
      ],
    };
    expect(extractStatusUpdates(payload)).toEqual([
      { messageId: "wamid.sent", status: "SENT", error: undefined },
      { messageId: "wamid.failed", status: "FAILED", error: "131026: Message undeliverable" },
    ]);
    expect(extractStatusUpdates({ nope: true })).toEqual([]);
  });
});
