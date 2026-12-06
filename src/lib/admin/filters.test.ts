import { describe, it, expect } from "vitest";
import { parseTab, bookingStatusFilter, orderStatusFilter, buildSearchWhere } from "./filters";
describe("admin filters", () => {
  it("parses tabs", () => {
    expect(parseTab("scheduled", ["all", "scheduled"], "all")).toBe("scheduled");
    expect(parseTab("bad", ["all", "scheduled"], "all")).toBe("all");
  });
  it("maps tabs", () => {
    expect(bookingStatusFilter("needs-scheduling")).toEqual(["PAID"]);
    expect(orderStatusFilter("to-ship")).toEqual(["PAID"]);
  });
  it("builds search shape", () => {
    expect(buildSearchWhere("customers", "Ada")).toHaveProperty("OR");
    expect(buildSearchWhere("orders", "9198")).toHaveProperty("OR");
  });
});
