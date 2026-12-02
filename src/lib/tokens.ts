import "server-only";
import { createHmac, createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { security } from "@/config/security";
import { requireEnv } from "./env";

type AccessTokenType = "booking" | "order";

function base64Url(value: Buffer | string): string {
  return Buffer.from(value).toString("base64url");
}

function keyForPurpose(purpose: string): Buffer {
  return createHmac("sha256", requireEnv("AUTH_SECRET"))
    .update(`astro-vastu:${purpose}:v1`)
    .digest();
}

export function createAccessToken(
  type: AccessTokenType,
  ref: string,
  ttlDays: number = security.accessTokenTtlDays,
  nowMs = Date.now(),
): string {
  const payload = { t: type, r: ref, e: Math.floor(nowMs / 1000) + ttlDays * 24 * 60 * 60 };
  const body = base64Url(JSON.stringify(payload));
  const signature = createHmac("sha256", keyForPurpose("access-token")).update(body).digest();
  return `${body}.${base64Url(signature)}`;
}

export function verifyAccessToken(
  token: string,
  expected: { type: AccessTokenType; ref: string },
  nowMs = Date.now(),
): boolean {
  const parts = token.split(".");
  if (parts.length !== 2 || parts[0] === undefined || parts[1] === undefined) return false;
  const [body, signatureText] = parts;
  if (!body || !signatureText || body.length > 4096 || signatureText.length > 256) return false;

  let signature: Buffer;
  try {
    signature = Buffer.from(signatureText, "base64url");
  } catch {
    return false;
  }
  const expectedSignature = createHmac("sha256", keyForPurpose("access-token"))
    .update(body)
    .digest();
  if (
    signature.length !== expectedSignature.length ||
    !timingSafeEqual(signature, expectedSignature)
  )
    return false;

  try {
    const payloadText = Buffer.from(body, "base64url").toString("utf8");
    const payload: unknown = JSON.parse(payloadText);
    if (typeof payload !== "object" || payload === null) return false;
    const candidate = payload as { t?: unknown; r?: unknown; e?: unknown };
    return (
      candidate.t === expected.type &&
      candidate.r === expected.ref &&
      typeof candidate.e === "number" &&
      candidate.e > nowMs / 1000
    );
  } catch {
    return false;
  }
}

export function generateOpaqueToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
