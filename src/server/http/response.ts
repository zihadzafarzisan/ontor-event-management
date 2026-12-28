import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export interface ErrorDetail {
  field?: string;
  message: string;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

export function ok<T>(
  data: T,
  status = 200,
  extraMeta?: Record<string, unknown>
): NextResponse {
  const requestId = crypto.randomUUID();
  const res = NextResponse.json(
    {
      data,
      meta: {
        requestId,
        timestamp: new Date().toISOString(),
        ...(extraMeta ?? {}),
      },
    },
    { status }
  );
  res.headers.set("X-Request-Id", requestId);
  return res;
}

export function fail(
  code: string,
  message: string,
  status: number,
  details?: ErrorDetail[]
): NextResponse {
  const requestId = crypto.randomUUID();
  const res = NextResponse.json(
    {
      error: {
        code,
        message,
        details: details ?? [],
        requestId,
      },
    },
    { status }
  );
  res.headers.set("X-Request-Id", requestId);
  return res;
}

export function zodToDetails(err: ZodError): ErrorDetail[] {
  return err.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join(".") : undefined,
    message: issue.message,
  }));
}

export function validationFail(err: ZodError): NextResponse {
  return fail(
    "VALIDATION_ERROR",
    "One or more fields failed validation.",
    422,
    zodToDetails(err)
  );
}

const globalForRateLimit = globalThis as unknown as {
  __ontorRateLimitStore?: Map<string, number[]>;
};

// shortcut: per-process in-memory rate-limit map; move to Upstash Redis or Vercel WAF before high-traffic multi-instance launch
const rateLimitStore: Map<string, number[]> =
  globalForRateLimit.__ontorRateLimitStore ?? new Map<string, number[]>();

if (!globalForRateLimit.__ontorRateLimitStore) {
  globalForRateLimit.__ontorRateLimitStore = rateLimitStore;
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;

  if (rateLimitStore.size > 10_000) {
    for (const [k, stamps] of rateLimitStore.entries()) {
      const active = stamps.filter((t) => t > cutoff);
      if (active.length === 0) {
        rateLimitStore.delete(k);
      } else {
        rateLimitStore.set(k, active);
      }
    }
  }

  const existing = rateLimitStore.get(key) ?? [];
  const active = existing.filter((t) => t > cutoff);

  if (active.length >= maxRequests) {
    const oldest = active[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    rateLimitStore.set(key, active);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec,
    };
  }

  active.push(now);
  rateLimitStore.set(key, active);

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - active.length),
    retryAfterSec: 0,
  };
}

export function rateLimitFail(retryAfterSec: number): NextResponse {
  const res = fail(
    "RATE_LIMITED",
    `Too many requests. Please retry after ${retryAfterSec} seconds.`,
    429
  );
  res.headers.set("Retry-After", String(retryAfterSec));
  return res;
}

export function getClientIp(req: Request): string {
  const cfIp = req.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  const vercelForwarded = req.headers.get("x-vercel-forwarded-for");
  if (vercelForwarded) {
    const parts = vercelForwarded
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const rightmost = parts[parts.length - 1];
    if (rightmost) return rightmost;
  }

  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const rightmost = parts[parts.length - 1];
    if (rightmost) return rightmost;
  }

  return "127.0.0.1";
}
