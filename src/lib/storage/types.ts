export interface PrivateStorage {
  kind: "r2" | "local";
  put(key: string, body: Buffer, contentType: string): Promise<void>;
  head(key: string): Promise<{ size: number; contentType: string | null } | null>;
  read(key: string): Promise<{ body: Buffer; contentType: string | null } | null>;
  delete(key: string): Promise<void>;
  createDownloadUrl(
    key: string,
    options: { fileName: string; contentType?: string; expiresInSeconds: number },
  ): Promise<string | null>;
  createUploadUrl(
    key: string,
    options: { contentType: string; expiresInSeconds: number },
  ): Promise<string | null>;
}

export function isSafeStorageKey(key: string): boolean {
  return (
    key.length > 0 &&
    key.length <= 300 &&
    !key.startsWith("/") &&
    !key.includes("..") &&
    !key.includes("//") &&
    /^[A-Za-z0-9/_.-]+$/.test(key)
  );
}
