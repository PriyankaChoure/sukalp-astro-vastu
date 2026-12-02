import { z } from "zod";
import { apiOk, getClientIp, readJsonBody, rateLimitedResponse } from "@/lib/api";
import { checkRateLimit } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";

function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

export async function GET(request: Request) {
  if (isProduction()) return new Response(null, { status: 404 });
  const ip = getClientIp(request.headers);
  const result = await checkRateLimit("devDemo", ip);
  if (!result.ok) return rateLimitedResponse(result.retryAfterSeconds);
  return apiOk({ remaining: result.remaining });
}

export async function POST(request: Request) {
  if (isProduction()) return new Response(null, { status: 404 });
  const ip = getClientIp(request.headers);
  const body = await readJsonBody(request, z.object({ token: z.string().optional().default("") }));
  if (!body.ok) return body.response;
  return apiOk({ turnstileValid: await verifyTurnstile(body.data.token, ip) });
}
