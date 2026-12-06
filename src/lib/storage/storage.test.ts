import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { isSafeStorageKey } from "./types";
import { createLocalStorage } from "./local";

describe("private local storage", () => {
  it("accepts safe keys and rejects unsafe keys", () => {
    expect(isSafeStorageKey("invoices/file.pdf")).toBe(true);
    expect(isSafeStorageKey("../escape")).toBe(false);
    expect(isSafeStorageKey("/absolute")).toBe(false);
    expect(isSafeStorageKey("bad//key")).toBe(false);
  });
  it("puts, heads, reads and deletes files", async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), "invoice-storage-"));
    const storage = createLocalStorage(root);
    await storage.put("deliverables/test/report.pdf", Buffer.from("PDF"), "application/pdf");
    expect(await storage.head("deliverables/test/report.pdf")).toMatchObject({
      size: 3,
      contentType: "application/pdf",
    });
    expect((await storage.read("deliverables/test/report.pdf"))?.body.toString()).toBe("PDF");
    await storage.delete("deliverables/test/report.pdf");
    expect(await storage.head("deliverables/test/report.pdf")).toBeNull();
  });
  it("rejects path traversal", async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), "invoice-storage-"));
    const storage = createLocalStorage(root);
    await expect(storage.read("../escape")).rejects.toThrow();
  });
});
