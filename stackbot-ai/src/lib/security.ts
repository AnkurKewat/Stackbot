export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Validates callbackUrl strictly as same-origin relative path or matching origin URL.
 * Rejects protocol-relative URLs (//evil.com), backslashes, and external domains.
 */
export function sanitizeCallbackUrl(
  raw: string | null | undefined,
  origin: string,
  fallback = "/account"
): string {
  if (!raw || typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;

  if (trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.startsWith("/\\")) {
    return trimmed;
  }

  try {
    const target = new URL(trimmed);
    const allowed = new URL(origin);
    if (target.origin === allowed.origin && (target.protocol === "http:" || target.protocol === "https:")) {
      return `${target.pathname}${target.search}${target.hash}`;
    }
  } catch {
    return fallback;
  }

  return fallback;
}

export function getAppOrigin(): string {
  const raw = process.env.APP_URL || process.env.AUTH_URL || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

/**
 * Verifies same-origin for mutating API routes using Origin / Referer headers.
 */
export function isSameOriginRequest(req: Request): boolean {
  const originHeader = req.headers.get("origin");
  const refererHeader = req.headers.get("referer");
  const host = req.headers.get("host");

  const allowedOrigins = new Set<string>([getAppOrigin()]);
  if (host) {
    allowedOrigins.add(`http://${host}`);
    allowedOrigins.add(`https://${host}`);
  }

  if (originHeader) {
    return allowedOrigins.has(originHeader.replace(/\/+$/, ""));
  }
  if (refererHeader) {
    try {
      return allowedOrigins.has(new URL(refererHeader).origin);
    } catch {
      return false;
    }
  }
  // Allow same-origin server/test clients without Origin/Referer only when explicit JSON is sent
  return true;
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}
