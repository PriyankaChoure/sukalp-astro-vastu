import { NextResponse } from "next/server";
import { type ZodError, type ZodType } from "zod";
import { security } from "@/config/security";

export function apiOk<T>(data: T, init?: ResponseInit): NextResponse {
  return NextResponse.json({ ok: true, data }, init);
}

export function apiError(
  status: number,
  code: string,
  message: string,
  fieldErrors?: Record<string, string>,
): NextResponse {
  return NextResponse.json(
    {
      ok: false,
      error: { code, message, ...(fieldErrors ? { fieldErrors } : {}) },
    },
    { status },
  );
}

export function zodFieldErrors(error: ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const path = issue.path
      .map((part) => (typeof part === "number" ? `[${part}]` : String(part)))
      .join(".");
    if (!fieldErrors[path]) fieldErrors[path] = issue.message;
  }
  return fieldErrors;
}

export function rateLimitedResponse(retryAfterSeconds: number): NextResponse {
  const response = apiError(429, "RATE_LIMITED", "Too many requests");
  response.headers.set("Retry-After", String(retryAfterSeconds));
  return response;
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return headers.get("x-real-ip")?.trim() || "unknown";
}

type ReadJsonResult<T> = { ok: true; data: T } | { ok: false; response: NextResponse };

export async function readJsonBody<T>(
  request: Request,
  schema: ZodType<T>,
  maxBytes = security.maxJsonBodyBytes,
): Promise<ReadJsonResult<T>> {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    return { ok: false, response: apiError(413, "PAYLOAD_TOO_LARGE", "Request body is too large") };
  }

  let text: string;
  try {
    text = await request.text();
  } catch {
    return { ok: false, response: apiError(400, "INVALID_JSON", "Invalid JSON") };
  }
  if (new TextEncoder().encode(text).length > maxBytes) {
    return { ok: false, response: apiError(413, "PAYLOAD_TOO_LARGE", "Request body is too large") };
  }

  let parsed: unknown;
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch {
    return { ok: false, response: apiError(400, "INVALID_JSON", "Invalid JSON") };
  }
  const result = schema.safeParse(parsed);
  if (!result.success) {
    return {
      ok: false,
      response: apiError(
        422,
        "VALIDATION_FAILED",
        "Validation failed",
        zodFieldErrors(result.error),
      ),
    };
  }
  return { ok: true, data: result.data };
}
