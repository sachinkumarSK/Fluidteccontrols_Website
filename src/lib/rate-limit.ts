const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS = 5;
const MAX_TRACKED_KEYS = 5000; // caps memory if flooded with spoofed keys

const hits = new Map<string, { count: number; resetAt: number }>();

function evictExpired(now: number) {
  for (const [key, entry] of hits) {
    if (now > entry.resetAt) hits.delete(key);
  }
}

/**
 * Fixed-window in-memory rate limiter. Lives for the lifetime of the Node
 * process, so it only works as a real limiter on a persistent server
 * (`next start`), not multi-instance serverless — fine for this site's
 * single-process deployment. Prevents a single visitor from triggering
 * unlimited outbound emails through the contact form.
 */
export function isRateLimited(
  key: string,
  maxRequests = MAX_REQUESTS,
  windowMs = WINDOW_MS,
): boolean {
  const now = Date.now();

  if (hits.size > MAX_TRACKED_KEYS) evictExpired(now);

  const entry = hits.get(key);
  if (!entry || now > entry.resetAt) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }

  entry.count += 1;
  return entry.count > maxRequests;
}
