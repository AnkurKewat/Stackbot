/**
 * Lightweight, zero-dependency in-memory IP rate limiter for Express.
 * Designed for single-instance production deployments (e.g. Render, Railway, VPS).
 */

const MAX_TRACKED_KEYS = 10_000;

function getClientIp(req) {
  return req.ip || req.socket?.remoteAddress || "unknown";
}

/**
 * Creates an Express rate-limiting middleware.
 *
 * @param {object} options
 * @param {number} options.windowMs - Time window in milliseconds.
 * @param {number} options.max - Maximum allowed hits per IP within the window.
 * @param {string} [options.message] - Error message returned on HTTP 429.
 * @param {string} [options.keyPrefix] - Namespace prefix to keep limiters independent.
 * @param {(req: import("express").Request, res: import("express").Response) => boolean} [options.skipCount]
 *   Optional predicate evaluated on `res` finish; when true, this request is not counted.
 */
export function createRateLimiter({
  windowMs,
  max,
  message = "Too many requests. Please try again later.",
  keyPrefix = "rl",
  skipCount,
}) {
  /** @type {Map<string, { count: number, resetAt: number }>} */
  const buckets = new Map();

  // Periodically evict expired entries so memory stays bounded.
  const cleanupIntervalMs = Math.max(60_000, Math.min(windowMs, 15 * 60_000));
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of buckets) {
      if (now >= entry.resetAt) buckets.delete(key);
    }
  }, cleanupIntervalMs);
  timer.unref?.();

  function getOrCreateEntry(key, now) {
    let entry = buckets.get(key);
    if (!entry || now >= entry.resetAt) {
      if (!entry && buckets.size >= MAX_TRACKED_KEYS) {
        // Evict expired entries first; if still full, drop the oldest inserted key.
        for (const [k, v] of buckets) {
          if (now >= v.resetAt) buckets.delete(k);
        }
        if (buckets.size >= MAX_TRACKED_KEYS) {
          const oldestKey = buckets.keys().next().value;
          if (oldestKey !== undefined) buckets.delete(oldestKey);
        }
      }
      entry = { count: 0, resetAt: now + windowMs };
      buckets.set(key, entry);
    }
    return entry;
  }

  function setHeaders(res, entry, now) {
    const remaining = Math.max(0, max - entry.count);
    const resetSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    res.setHeader("RateLimit-Limit", String(max));
    res.setHeader("RateLimit-Remaining", String(remaining));
    res.setHeader("RateLimit-Reset", String(resetSeconds));
    return resetSeconds;
  }

  return function rateLimitMiddleware(req, res, next) {
    const now = Date.now();
    const key = `${keyPrefix}:${getClientIp(req)}`;
    const entry = getOrCreateEntry(key, now);

    if (entry.count >= max) {
      const retryAfter = setHeaders(res, entry, now);
      res.setHeader("Retry-After", String(retryAfter));
      return res.status(429).json({ error: message });
    }

    if (typeof skipCount === "function") {
      setHeaders(res, entry, now);
      res.on("finish", () => {
        if (skipCount(req, res)) return;
        const current = getOrCreateEntry(key, Date.now());
        current.count += 1;
      });
      return next();
    }

    entry.count += 1;
    setHeaders(res, entry, now);
    next();
  };
}
