import { describe, expect, it } from "vitest";
import { checkDownloadLink, safeFileName, contentDispositionAttachment } from "./download-rules";

describe("download rules", () => {
  const now = new Date("2026-04-01T00:00:00Z");
  const base = {
    expiresAt: new Date("2026-04-02T00:00:00Z"),
    revokedAt: null,
    downloadCount: 0,
    maxDownloads: 5,
  };
  it("checks links in revoked, expired, limit order", () => {
    expect(checkDownloadLink(base, now)).toBe("ok");
    expect(checkDownloadLink({ ...base, revokedAt: now }, now)).toBe("revoked");
    expect(checkDownloadLink({ ...base, expiresAt: now }, now)).toBe("expired");
    expect(checkDownloadLink({ ...base, downloadCount: 5 }, now)).toBe("limit_reached");
  });
  it("sanitises names and content disposition", () => {
    expect(safeFileName("../../My report.pdf")).toBe("My-report.pdf");
    expect(safeFileName("")).toBe("file");
    expect(contentDispositionAttachment("my report.pdf")).toContain("filename=");
  });
});
