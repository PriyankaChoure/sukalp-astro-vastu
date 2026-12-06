import "server-only";
import {
  S3Client,
  PutObjectCommand,
  HeadObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { contentDispositionAttachment } from "@/lib/download-rules";
import type { PrivateStorage } from "./types";
import { isSafeStorageKey } from "./types";

export function createR2Storage(input: {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
}): PrivateStorage {
  const client = new S3Client({
    region: "auto",
    endpoint: `https://${input.accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: input.accessKeyId,
      secretAccessKey: input.secretAccessKey,
    },
  });
  function assertKey(key: string) {
    if (!isSafeStorageKey(key)) throw new Error("Unsafe storage key");
  }

  return {
    kind: "r2",
    async put(key, body, contentType) {
      assertKey(key);
      await client.send(
        new PutObjectCommand({
          Bucket: input.bucket,
          Key: key,
          Body: body,
          ContentType: contentType,
        }),
      );
    },
    async head(key) {
      assertKey(key);
      try {
        const result = await client.send(new HeadObjectCommand({ Bucket: input.bucket, Key: key }));
        return { size: result.ContentLength ?? 0, contentType: result.ContentType ?? null };
      } catch (error) {
        const name = (error as { name?: string }).name;
        const status = (error as { $metadata?: { httpStatusCode?: number } }).$metadata
          ?.httpStatusCode;
        if (name === "NotFound" || status === 404) return null;
        throw error;
      }
    },
    async read(key) {
      assertKey(key);
      try {
        const result = await client.send(new GetObjectCommand({ Bucket: input.bucket, Key: key }));
        if (!result.Body) return null;
        return {
          body: Buffer.from(await result.Body.transformToByteArray()),
          contentType: result.ContentType ?? null,
        };
      } catch (error) {
        const name = (error as { name?: string }).name;
        const status = (error as { $metadata?: { httpStatusCode?: number } }).$metadata
          ?.httpStatusCode;
        if (name === "NoSuchKey" || name === "NotFound" || status === 404) return null;
        throw error;
      }
    },
    async delete(key) {
      assertKey(key);
      await client.send(new DeleteObjectCommand({ Bucket: input.bucket, Key: key }));
    },
    async createDownloadUrl(key, options) {
      assertKey(key);
      return getSignedUrl(
        client,
        new GetObjectCommand({
          Bucket: input.bucket,
          Key: key,
          ResponseContentDisposition: contentDispositionAttachment(options.fileName),
          ResponseContentType: options.contentType,
        }),
        { expiresIn: options.expiresInSeconds },
      );
    },
    async createUploadUrl(key, options) {
      assertKey(key);
      return getSignedUrl(
        client,
        new PutObjectCommand({
          Bucket: input.bucket,
          Key: key,
          ContentType: options.contentType,
        }),
        { expiresIn: options.expiresInSeconds },
      );
    },
  };
}
