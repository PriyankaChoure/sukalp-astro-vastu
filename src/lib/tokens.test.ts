import { describe, expect, it } from "vitest";
import { createAccessToken, generateOpaqueToken, hashToken, verifyAccessToken } from "./tokens";

describe("signed access tokens", () => {
  const now = 1_800_000_000_000;
  it("accepts valid tokens and hashes opaque tokens", () => {
    const token = createAccessToken("booking", "BK-ABCD-EFGH", 1, now);
    expect(verifyAccessToken(token, { type: "booking", ref: "BK-ABCD-EFGH" }, now)).toBe(true);
    expect(verifyAccessToken(token, { type: "order", ref: "BK-ABCD-EFGH" }, now)).toBe(false);
    expect(verifyAccessToken(token, { type: "booking", ref: "BK-WXYZ-1234" }, now)).toBe(false);
    expect(verifyAccessToken(`${token}x`, { type: "booking", ref: "BK-ABCD-EFGH" }, now)).toBe(
      false,
    );
  });
  it("rejects expired tokens and detects tampering", () => {
    const token = createAccessToken("order", "OD-ABCD-EFGH", 1, now);
    const [body] = token.split(".");
    expect(
      verifyAccessToken(
        `${body}.AAAAAAAAAAAAAAAAAAAA`,
        { type: "order", ref: "OD-ABCD-EFGH" },
        now,
      ),
    ).toBe(false);
    expect(
      verifyAccessToken(
        token,
        { type: "order", ref: "OD-ABCD-EFGH" },
        now + 2 * 24 * 60 * 60 * 1000,
      ),
    ).toBe(false);
  });
  it("creates opaque tokens and hashes them", () => {
    const token = generateOpaqueToken();
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(hashToken(token)).toMatch(/^[a-f0-9]{64}$/);
  });
});
