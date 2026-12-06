import { describe, it, expect } from "vitest";
import { createSessionToken, verifySessionToken } from "./session";
describe("admin session", () => {
  it("round trips", async () => {
    const now = new Date("2026-12-10T00:00:00Z");
    const token = await createSessionToken({
      email: "owner@example.com",
      authSecret: "secret",
      hours: 8,
      now,
    });
    expect(await verifySessionToken(token, "secret", now)).toEqual({ email: "owner@example.com" });
  });
  it("rejects wrong secret and tampering", async () => {
    const now = new Date();
    const token = await createSessionToken({
      email: "owner@example.com",
      authSecret: "secret",
      hours: 8,
      now,
    });
    expect(await verifySessionToken(token, "wrong", now)).toBeNull();
    expect(await verifySessionToken(`${token}tampered`, "secret", now)).toBeNull();
  });
  it("expires and rejects garbage", async () => {
    const now = new Date("2026-12-10T00:00:00Z");
    const token = await createSessionToken({
      email: "owner@example.com",
      authSecret: "secret",
      hours: 1,
      now,
    });
    expect(
      await verifySessionToken(token, "secret", new Date(now.getTime() + 2 * 3600000)),
    ).toBeNull();
    expect(await verifySessionToken("garbage", "secret", now)).toBeNull();
  });
});
