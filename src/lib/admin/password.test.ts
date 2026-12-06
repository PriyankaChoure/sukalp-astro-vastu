import { describe, it, expect, vi } from "vitest";
import bcrypt from "bcryptjs";
import { decodePasswordHash, verifyAdminCredentials } from "./password";
describe("admin password", () => {
  it("decodes base64 and raw", () => {
    const raw = bcrypt.hashSync("password", 4);
    expect(decodePasswordHash(Buffer.from(raw).toString("base64"))).toBe(raw);
    expect(decodePasswordHash(raw)).toBe(raw);
  });
  it("accepts correct credentials and rejects wrong", async () => {
    const hash = bcrypt.hashSync("correct horse battery", 4);
    vi.stubEnv("ADMIN_EMAIL", "Owner@Example.com");
    vi.stubEnv("ADMIN_PASSWORD_HASH", Buffer.from(hash).toString("base64"));
    expect(
      await verifyAdminCredentials({
        email: " owner@example.com ",
        password: "correct horse battery",
      }),
    ).toBe(true);
    expect(await verifyAdminCredentials({ email: "owner@example.com", password: "wrong" })).toBe(
      false,
    );
    vi.unstubAllEnvs();
  });
  it("wrong email and missing env remain false", async () => {
    const hash = bcrypt.hashSync("correct horse battery", 4);
    vi.stubEnv("ADMIN_EMAIL", "owner@example.com");
    vi.stubEnv("ADMIN_PASSWORD_HASH", Buffer.from(hash).toString("base64"));
    expect(
      await verifyAdminCredentials({
        email: "other@example.com",
        password: "correct horse battery",
      }),
    ).toBe(false);
    vi.stubEnv("ADMIN_EMAIL", "");
    vi.stubEnv("ADMIN_PASSWORD_HASH", "");
    expect(
      await verifyAdminCredentials({
        email: "owner@example.com",
        password: "correct horse battery",
      }),
    ).toBe(false);
    vi.unstubAllEnvs();
  });
});
