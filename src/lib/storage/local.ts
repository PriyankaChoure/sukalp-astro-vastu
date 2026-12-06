import fs from "node:fs/promises";
import path from "node:path";
import type { PrivateStorage } from "./types";
import { isSafeStorageKey } from "./types";

export function createLocalStorage(rootDir: string): PrivateStorage {
  const root = path.resolve(rootDir);

  function resolved(key: string): string {
    if (!isSafeStorageKey(key)) throw new Error("Unsafe storage key");
    const target = path.resolve(root, ...key.split("/"));
    if (target !== root && !target.startsWith(`${root}${path.sep}`)) {
      throw new Error("Storage key resolves outside storage root");
    }
    return target;
  }

  return {
    kind: "local",
    async put(key, body, contentType) {
      const target = resolved(key);
      await fs.mkdir(path.dirname(target), { recursive: true });
      await fs.writeFile(target, body);
      await fs.writeFile(`${target}.meta.json`, JSON.stringify({ contentType }));
    },
    async head(key) {
      try {
        const target = resolved(key);
        const stat = await fs.stat(target);
        let contentType: string | null = null;
        try {
          const meta = JSON.parse(await fs.readFile(`${target}.meta.json`, "utf8")) as {
            contentType?: unknown;
          };
          contentType = typeof meta.contentType === "string" ? meta.contentType : null;
        } catch {}
        return { size: stat.size, contentType };
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
        throw error;
      }
    },
    async read(key) {
      try {
        const head = await this.head(key);
        if (!head) return null;
        return { body: await fs.readFile(resolved(key)), contentType: head.contentType };
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
        throw error;
      }
    },
    async delete(key) {
      const target = resolved(key);
      await Promise.allSettled([fs.unlink(target), fs.unlink(`${target}.meta.json`)]);
    },
    async createDownloadUrl() {
      return null;
    },
    async createUploadUrl() {
      return null;
    },
  };
}
