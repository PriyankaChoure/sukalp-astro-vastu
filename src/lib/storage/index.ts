import "server-only";
import path from "node:path";
import { createLocalStorage } from "./local";
import { createR2Storage } from "./r2";
import type { PrivateStorage } from "./types";

let storage: PrivateStorage | null = null;

export function getStorage(): PrivateStorage {
  if (storage) return storage;
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET;
  if (accountId && accessKeyId && secretAccessKey && bucket) {
    storage = createR2Storage({ accountId, accessKeyId, secretAccessKey, bucket });
  } else if (process.env.NODE_ENV !== "production") {
    storage = createLocalStorage(path.join(process.cwd(), ".data", "private"));
  } else {
    throw new Error("Private storage is not configured");
  }
  return storage;
}
