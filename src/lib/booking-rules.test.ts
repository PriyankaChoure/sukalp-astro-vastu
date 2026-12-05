import { describe, expect, it } from "vitest";
import { detailsMatchKind } from "./booking-rules";

describe("detailsMatchKind", () => {
  it("matches astrology and Vastu details to their consultation kinds", () => {
    expect(detailsMatchKind("ASTROLOGY", "ASTROLOGY")).toBe(true);
    expect(detailsMatchKind("VASTU", "VASTU")).toBe(true);
    expect(detailsMatchKind("ASTROLOGY", "VASTU")).toBe(false);
  });
});
