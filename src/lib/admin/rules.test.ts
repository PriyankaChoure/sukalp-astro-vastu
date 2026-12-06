import { describe, expect, it } from "vitest";
import {
  canTransitionBooking,
  canTransitionOrder,
  parseIstDateTimeLocal,
  toIstDateTimeLocal,
  isHttpUrl,
  isValidTrackingNumber,
  canAnonymiseCustomer,
} from "./rules";

describe("admin rules", () => {
  it("allows defined booking transitions", () => {
    expect(canTransitionBooking("PAID", "SCHEDULED")).toBe(true);
    expect(canTransitionBooking("SCHEDULED", "COMPLETED")).toBe(true);
    expect(canTransitionBooking("COMPLETED", "CANCELLED")).toBe(false);
  });
  it("allows defined order transitions", () => {
    expect(canTransitionOrder("PAID", "SHIPPED")).toBe(true);
    expect(canTransitionOrder("SHIPPED", "DELIVERED")).toBe(true);
    expect(canTransitionOrder("DELIVERED", "SHIPPED")).toBe(false);
  });
  it("parses IST and round trips", () => {
    expect(parseIstDateTimeLocal("2026-12-10T16:30")?.toISOString()).toBe(
      "2026-12-10T11:00:00.000Z",
    );
    expect(parseIstDateTimeLocal("2026-02-30T16:30")).toBeNull();
    const date = new Date("2026-12-10T11:00:00.000Z");
    expect(toIstDateTimeLocal(date)).toBe("2026-12-10T16:30");
  });
  it("validates URLs and tracking", () => {
    expect(isHttpUrl("https://example.com/path", { httpsOnly: true })).toBe(true);
    expect(isHttpUrl("javascript://alert", { httpsOnly: true })).toBe(false);
    expect(isHttpUrl("ftp://example.com", { httpsOnly: false })).toBe(false);
    expect(isValidTrackingNumber("AB 12-/34")).toBe(true);
  });
  it("blocks anonymising open customers", () => {
    expect(canAnonymiseCustomer({ openBookings: 1, openOrders: 0 }).ok).toBe(false);
    expect(canAnonymiseCustomer({ openBookings: 0, openOrders: 0 }).ok).toBe(true);
  });
});
