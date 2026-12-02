import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { security } from "@/config/security";
import { env } from "./env";

type RateLimitName = keyof typeof security.rateLimits;
type RateLimitResult = {
  ok: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
};

const limiters = new Map<RateLimitName, Ratelimit>();
const memoryWindows = new Map<string, number[]>();
let redis: Redis | undefined;

function failOpen(name: RateLimitName): RateLimitResult {
  const policy = security.rateLimits[name];
  return {
    ok: policy.failOpen,
    limit: policy.limit,
    remaining: policy.failOpen ? policy.limit : 0,
    retryAfterSeconds: policy.windowSeconds,
  };
}

function inMemoryLimit(name: RateLimitName, identifier: string): RateLimitResult {
  const policy = security.rateLimits[name];
  const now = Date.now();
  const key = `${name}:${identifier}`;
  const cutoff = now - policy.windowSeconds * 1000;
  const timestamps = (memoryWindows.get(key) ?? []).filter((timestamp) => timestamp > cutoff);
  if (timestamps.length >= policy.limit) {
    const oldest = timestamps[0] ?? now;
    return {
      ok: false,
      limit: policy.limit,
      remaining: 0,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((oldest + policy.windowSeconds * 1000 - now) / 1000),
      ),
    };
  }
  timestamps.push(now);
  memoryWindows.set(key, timestamps);
  return {
    ok: true,
    limit: policy.limit,
    remaining: Math.max(0, policy.limit - timestamps.length),
    retryAfterSeconds: 0,
  };
}

export async function checkRateLimit(
  name: RateLimitName,
  identifier: string,
): Promise<RateLimitResult> {
  const policy = security.rateLimits[name];
  const url = env.UPSTASH_REDIS_REST_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    if (process.env.NODE_ENV === "production") {
      console.error(`Rate limiting unavailable for ${name}: Upstash is not configured`);
      return failOpen(name);
    }
    return inMemoryLimit(name, identifier);
  }

  try {
    redis ??= new Redis({ url, token });
    let limiter = limiters.get(name);
    if (!limiter) {
      limiter = new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(policy.limit, `${policy.windowSeconds} s`),
        prefix: `ratelimit:${name}`,
      });
      limiters.set(name, limiter);
    }
    const result = await limiter.limit(identifier);
    return {
      ok: result.success,
      limit: result.limit,
      remaining: result.remaining,
      retryAfterSeconds: result.success
        ? 0
        : Math.max(1, Math.ceil((result.reset - Date.now()) / 1000)),
    };
  } catch (error) {
    console.error(`Rate limiting failed for ${name}`, error);
    return failOpen(name);
  }
}
