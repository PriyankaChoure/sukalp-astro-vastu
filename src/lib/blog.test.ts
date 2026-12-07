import { describe, expect, it } from "vitest";
import {
  buildPageInfo,
  countWords,
  formatBlogDate,
  isReservedBlogSlug,
  readingTimeMinutes,
  safeHref,
} from "./blog";

describe("blog helpers", () => {
  it("calculates reading time with a minimum of one minute", () => {
    expect(readingTimeMinutes(0)).toBe(1);
    expect(readingTimeMinutes(201, 200)).toBe(2);
  });

  it("counts words", () => {
    expect(countWords("  Astrology  and Vastu\n guidance  ")).toBe(4);
  });

  it("allows safe links and rejects unsafe schemes", () => {
    expect(safeHref("https://example.com")).toBe("https://example.com");
    expect(safeHref("mailto:hello@example.com")).toBe("mailto:hello@example.com");
    expect(safeHref("tel:+911234567890")).toBe("tel:+911234567890");
    expect(safeHref("/blog")).toBe("/blog");
    expect(safeHref("javascript:alert(1)")).toBeNull();
    expect(safeHref("data:text/plain,test")).toBeNull();
    expect(safeHref("vbscript:test")).toBeNull();
  });

  it("formats dates in India time", () => {
    expect(formatBlogDate("2026-12-05T20:30:00Z")).toBe("6 Dec 2026");
  });

  it("checks reserved slugs case-insensitively", () => {
    expect(isReservedBlogSlug("CATEGORY")).toBe(true);
    expect(isReservedBlogSlug("guidance")).toBe(false);
  });

  it("builds clamped page slices", () => {
    expect(buildPageInfo({ page: 0, pageSize: 9, total: 25 })).toEqual({
      page: 1,
      totalPages: 3,
      from: 0,
      to: 9,
    });
    expect(buildPageInfo({ page: 99, pageSize: 9, total: 25 })).toEqual({
      page: 3,
      totalPages: 3,
      from: 18,
      to: 27,
    });
  });
});
