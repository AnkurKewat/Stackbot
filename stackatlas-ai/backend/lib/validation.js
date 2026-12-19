export const PRICING_TIERS = ["free", "freemium", "paid", "open_source"];

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const clip = (v, max) => String(v ?? "").trim().slice(0, max);

export const slugify = (v) =>
  String(v ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);

export function isHttpUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

/** Normalizes a URL for deduplication (ignores protocol, leading www., and trailing slash). */
export function normalizeWebsiteUrl(value) {
  try {
    const u = new URL(String(value ?? "").trim());
    const host = u.hostname.toLowerCase().replace(/^www\./, "");
    const path = u.pathname.replace(/\/+$/, "");
    return `${host}${path}${u.search}`.toLowerCase();
  } catch {
    return "";
  }
}

export function cleanList(input, maxItems, maxLen) {
  if (!Array.isArray(input)) return [];
  const items = input
    .filter((s) => typeof s === "string")
    .map((s) => clip(s, maxLen))
    .filter(Boolean);
  return [...new Set(items)].slice(0, maxItems);
}

/** Extracts and parses a non-null plain JSON object from a Gemini response. */
export function parseJsonFromResponse(response) {
  const rawText = typeof response?.text === "string" ? response.text.trim() : "";
  if (!rawText) throw new Error("Empty response from Gemini");
  const jsonText = rawText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const parsed = JSON.parse(jsonText);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Malformed JSON object from Gemini");
  }
  return parsed;
}

export function isQuotaError(err) {
  const msg = String(err?.message ?? "").toLowerCase();
  return err?.status === 429 || msg.includes("resource_exhausted") || msg.includes("exceeded your current quota");
}

export function isOverloadError(err) {
  const msg = String(err?.message ?? "").toLowerCase();
  return err?.status === 503 || msg.includes("unavailable") || msg.includes("high demand");
}

/** Calls Gemini and automatically retries once on a fallback model when the primary returns 503. */
export async function generateWithFallback({ ai, model, contents, config, fallbackModel = "gemini-3.5-flash" }) {
  try {
    return await ai.models.generateContent({ model, contents, config });
  } catch (err) {
    if (isOverloadError(err) && model !== fallbackModel) {
      console.warn(`Model ${model} returned 503; falling back to ${fallbackModel}.`);
      return await ai.models.generateContent({ model: fallbackModel, contents, config });
    }
    throw err;
  }
}

export function toGeminiHttpError(err, fallbackMessage) {
  if (err instanceof HttpError) return err;
  if (isQuotaError(err)) {
    return new HttpError(429, "Gemini API quota or rate limit exceeded. Check your Google AI Studio plan or try again later.");
  }
  const msg = String(err?.message ?? "").toLowerCase();
  if (err?.status === 401 || err?.status === 403 || msg.includes("api_key_invalid")) {
    const authMessage =
      process.env.NODE_ENV === "production"
        ? "Gemini API authentication failed. Please check the server configuration."
        : "Gemini API authentication failed. Verify GEMINI_API_KEY in backend/.env.";
    return new HttpError(502, authMessage);
  }
  if (isOverloadError(err)) {
    return new HttpError(503, "Gemini is temporarily experiencing high demand. Please try again in a moment.");
  }
  return new HttpError(502, fallbackMessage);
}
