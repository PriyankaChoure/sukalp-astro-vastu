import { describe, it, expect } from "vitest";
import { parsePage, buildPageInfo } from "./pagination";
describe("admin pagination", () => {
  it("parses page", () => {
    expect(parsePage(undefined)).toBe(1);
    expect(parsePage("3")).toBe(3);
    expect(parsePage("-1")).toBe(1);
    expect(parsePage("abc")).toBe(1);
  });
  it("builds page info", () => {
    const r = buildPageInfo({ page: 2, pageSize: 20, total: 45 });
    expect(r).toEqual({ page: 2, totalPages: 3, skip: 20, take: 20, hasPrev: true, hasNext: true });
  });
});
