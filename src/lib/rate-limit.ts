interface RateEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateEntry>();

// Periodically prune expired entries so memory never grows unbounded
function cleanupExpired(now: number) {
  if (store.size < 500) return;
  for (const [key, entry] of store.entries()) {
    if (now > entry.resetAt) {
      store.delete(key);
    }
  }
}

/**
 * Extracts the client IP address from Vercel / reverse-proxy headers.
 */
export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

/**
 * Checks and increments a rate-limit bucket.
 * Returns { allowed: false, retryAfterSec } when maxAttempts is exceeded within windowMs.
 */
export function checkRateLimit(
  bucketKey: string,
  maxAttempts: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  cleanupExpired(now);

  const existing = store.get(bucketKey);
  if (!existing || now > existing.resetAt) {
    store.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= maxAttempts) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

/**
 * Resets a rate-limit bucket (used when an admin logs in with the right password).
 */
export function resetRateLimit(bucketKey: string): void {
  store.delete(bucketKey);
}