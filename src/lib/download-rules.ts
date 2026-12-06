export function checkDownloadLink(
  link: {
    expiresAt: Date;
    revokedAt: Date | null;
    downloadCount: number;
    maxDownloads: number;
  },
  now = new Date(),
): "ok" | "revoked" | "expired" | "limit_reached" {
  if (link.revokedAt) return "revoked";
  if (link.expiresAt <= now) return "expired";
  if (link.downloadCount >= link.maxDownloads) return "limit_reached";
  return "ok";
}

export function safeFileName(name: string): string {
  let safe = name
    .replace(/[\\/]/g, "-")
    .replace(/[^A-Za-z0-9._ -]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+/, "")
    .slice(0, 100);
  if (!safe) safe = "file";
  return safe;
}

export function contentDispositionAttachment(fileName: string): string {
  const ascii =
    safeFileName(fileName)
      .replace(/[^\x20-\x7E]/g, "")
      .replace(/["\\]/g, "_") || "file";
  const encoded = encodeURIComponent(safeFileName(fileName));
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encoded}`;
}
