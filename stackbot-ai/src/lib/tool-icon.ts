/**
 * Utilities for normalizing external tool URLs and resolving reliable icon URLs.
 */

const EXPLICIT_SCHEME_RE = /^[a-z][a-z0-9+.-]*:/i;

export function normalizeToolUrl(url?: string | null): string | null {
  if (typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed || trimmed === "#") return null;

  // Reject non-http(s) explicit schemes (javascript:, data:, mailto:, ftp:, etc.).
  if (EXPLICIT_SCHEME_RE.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    return null;
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (!parsed.hostname || (!parsed.hostname.includes(".") && parsed.hostname !== "localhost")) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function getToolIconUrl(url?: string | null, _brandKey?: string): string | null {
  void _brandKey;
  const normalized = normalizeToolUrl(url);
  if (!normalized) return null;

  try {
    const hostname = new URL(normalized).hostname.toLowerCase().replace(/^www\./, "");
    if (!hostname) return null;
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=128`;
  } catch {
    return null;
  }
}

export function getToolMonogram(name: string): string {
  const words = name
    .trim()
    .split(/[\s\-_/]+/)
    .filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
}

const MONOGRAM_PALETTES = [
  { bg: "#EEF2FF", text: "#3730A3" }, // indigo
  { bg: "#ECFDF5", text: "#065F46" }, // emerald
  { bg: "#FFF7ED", text: "#9A3412" }, // orange
  { bg: "#F0F9FF", text: "#075985" }, // sky
  { bg: "#FDF2F8", text: "#9D174D" }, // pink
  { bg: "#F5F3FF", text: "#5B21B6" }, // violet
  { bg: "#FEFCE8", text: "#854D0E" }, // amber
  { bg: "#F0FDFA", text: "#115E59" }, // teal
] as const;

export function getMonogramColors(name: string): { bg: string; text: string } {
  const input = name.trim().toLowerCase() || "tool";
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return MONOGRAM_PALETTES[hash % MONOGRAM_PALETTES.length];
}
