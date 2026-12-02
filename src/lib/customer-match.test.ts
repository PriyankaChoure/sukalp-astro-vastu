import { describe, expect, it } from "vitest";
import { pickCustomerMatch } from "./customer-match";

describe("pickCustomerMatch", () => {
  it("returns both for the same customer", () => {
    expect(pickCustomerMatch({ id: "1" }, { id: "1" })).toEqual({
      customer: { id: "1" },
      matchedBy: "both",
      conflict: false,
    });
  });
  it("prefers email and flags conflicts", () => {
    expect(pickCustomerMatch({ id: "1" }, { id: "2" })).toEqual({
      customer: { id: "1" },
      matchedBy: "email",
      conflict: true,
    });
  });
  it("handles one or no match", () => {
    expect(pickCustomerMatch({ id: "1" }, null).matchedBy).toBe("email");
    expect(pickCustomerMatch(null, { id: "2" }).matchedBy).toBe("whatsapp");
    expect(pickCustomerMatch(null, null).matchedBy).toBeNull();
  });
});
