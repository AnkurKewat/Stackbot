import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export type RateLimitKind = "login" | "signup" | "forgot" | "resend";

const LIMITS: Record<RateLimitKind, { max: number; windowMs: number; windowStr: "15 m" | "1 h" }> = {
  login: { max: 10, windowMs: 15 * 60 * 1000, windowStr: "15 m" },
  signup: { max: 5, windowMs: 15 * 60 * 1000, windowStr: "15 m" },
  forgot: { max: 5, windowMs: 15 * 60 * 1000, windowStr: "15 m" },
  resend: { max: 4, windowMs: 15 * 60 * 1000, windowStr: "15 m" },
};

const LOCKOUT_MAX_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;

const globalStore = globalThis as unknown as {
  rateBuckets?: Map<string, number[]>;
  failedLogins?: Map<string, number[]>;
  upstashLimiters?: Map<string, Ratelimit>;
  redisClient?: Redis;
};

const memoryBuckets = (globalStore.rateBuckets ??= new Map<string, number[]>());
const memoryFailedLogins = (globalStore.failedLogins ??= new Map<string, number[]>());

function getRedis(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  if (!globalStore.redisClient) {
    globalStore.redisClient = new Redis({ url, token });
  }
  return globalStore.redisClient;
}

function getUpstashLimiter(kind: RateLimitKind): Ratelimit | null {
  const redis = getRedis();
  if (!redis) return null;
  const cache = (globalStore.upstashLimiters ??= new Map<string, Ratelimit>());
  if (!cache.has(kind)) {
    const cfg = LIMITS[kind];
    cache.set(
      kind,
      new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(cfg.max, cfg.windowStr),
        prefix: `stackbot:rl:${kind}`,
      })
    );
  }
  return cache.get(kind)!;
}

function checkMemoryWindow(store: Map<string, number[]>, key: string, max: number, windowMs: number) {
  const now = Date.now();
  const cutoff = now - windowMs;
  const prev = (store.get(key) ?? []).filter((ts) => ts > cutoff);
  if (prev.length >= max) {
    const retryAfterSec = Math.max(1, Math.ceil((prev[0] + windowMs - now) / 1000));
    store.set(key, prev);
    return { allowed: false, remaining: 0, retryAfterSec };
  }
  prev.push(now);
  store.set(key, prev);
  return { allowed: true, remaining: max - prev.length, retryAfterSec: 0 };
}

export async function checkRateLimit(kind: RateLimitKind, key: string) {
  const upstash = getUpstashLimiter(kind);
  if (upstash) {
    const res = await upstash.limit(key);
    return {
      allowed: res.success,
      remaining: res.remaining,
      retryAfterSec: res.success ? 0 : Math.max(1, Math.ceil((res.reset - Date.now()) / 1000)),
    };
  }
  const cfg = LIMITS[kind];
  return checkMemoryWindow(memoryBuckets, `${kind}:${key}`, cfg.max, cfg.windowMs);
}

export async function isLoginLocked(ip: string, email: string): Promise<{ locked: boolean; retryAfterSec: number }> {
  const key = `lockout:${ip}:${email}`;
  const redis = getRedis();
  if (redis) {
    const count = (await redis.get<number>(key)) ?? 0;
    if (count >= LOCKOUT_MAX_ATTEMPTS) {
      const ttl = await redis.ttl(key);
      return { locked: true, retryAfterSec: ttl > 0 ? ttl : 900 };
    }
    return { locked: false, retryAfterSec: 0 };
  }

  const now = Date.now();
  const cutoff = now - LOCKOUT_WINDOW_MS;
  const attempts = (memoryFailedLogins.get(key) ?? []).filter((ts) => ts > cutoff);
  memoryFailedLogins.set(key, attempts);
  if (attempts.length >= LOCKOUT_MAX_ATTEMPTS) {
    const retryAfterSec = Math.max(1, Math.ceil((attempts[0] + LOCKOUT_WINDOW_MS - now) / 1000));
    return { locked: true, retryAfterSec };
  }
  return { locked: false, retryAfterSec: 0 };
}

export async function recordFailedLogin(ip: string, email: string): Promise<void> {
  const key = `lockout:${ip}:${email}`;
  const redis = getRedis();
  if (redis) {
    const next = await redis.incr(key);
    if (next === 1) await redis.expire(key, Math.ceil(LOCKOUT_WINDOW_MS / 1000));
    return;
  }

  const now = Date.now();
  const cutoff = now - LOCKOUT_WINDOW_MS;
  const attempts = (memoryFailedLogins.get(key) ?? []).filter((ts) => ts > cutoff);
  attempts.push(now);
  memoryFailedLogins.set(key, attempts);
}

export async function clearFailedLogins(ip: string, email: string): Promise<void> {
  const key = `lockout:${ip}:${email}`;
  const redis = getRedis();
  if (redis) {
    await redis.del(key);
    return;
  }
  memoryFailedLogins.delete(key);
}
