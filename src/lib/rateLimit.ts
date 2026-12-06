/**
 * Small fixed-window rate limiter kept in memory.
 *
 * Good enough for one server or a few serverless instances at MVP scale:
 * each instance counts on its own, so the real limit is "N per instance".
 * Swap for a shared store (Upstash, Vercel KV) if abuse becomes a problem.
 */
type Bucket = { count: number; resetAt: number };

export class RateLimiter {
  private buckets = new Map<string, Bucket>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly maxKeys = 5000,
  ) {}

  /** Returns true if the call is allowed, and counts it. */
  hit(key: string, now: number = Date.now()): boolean {
    const bucket = this.buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      if (this.buckets.size >= this.maxKeys) this.prune(now);
      this.buckets.set(key, { count: 1, resetAt: now + this.windowMs });
      return true;
    }
    if (bucket.count >= this.limit) return false;
    bucket.count += 1;
    return true;
  }

  private prune(now: number) {
    for (const [k, b] of this.buckets) if (b.resetAt <= now) this.buckets.delete(k);
    // Still full of live keys: drop the oldest entries rather than grow forever.
    while (this.buckets.size >= this.maxKeys) {
      const first = this.buckets.keys().next().value;
      if (first === undefined) break;
      this.buckets.delete(first);
    }
  }
}

export const bookingLimiter = new RateLimiter(5, 10 * 60 * 1000);
export const applicationLimiter = new RateLimiter(3, 60 * 60 * 1000);
export const opsLoginLimiter = new RateLimiter(5, 15 * 60 * 1000);

/** Best-effort client IP from proxy headers. */
export function clientIp(h: Headers): string {
  const fwd = h.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return h.get("x-real-ip") ?? "unknown";
}
