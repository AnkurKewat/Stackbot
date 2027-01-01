import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getToolIconUrl, normalizeToolUrl } from "@/lib/tool-icon";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

interface RemoteTool {
  id: number;
  slug: string;
  name: string;
  website_url?: string | null;
  status?: string;
}

interface GitHubRepo {
  name: string;
  description: string | null;
  homepage: string | null;
  html_url: string;
  stargazers_count: number;
}

interface GeminiSyncResponse {
  added_count?: number;
  skipped_count?: number;
  added?: Array<{ slug?: string; website_url?: string }>;
}

const DEFAULT_REMOTE_API = "https://stackbot-production-f8f183a5.up.railway.app";

function isValidBearerToken(authHeader: string | null, expectedSecret: string): boolean {
  if (!authHeader || !expectedSecret) return false;
  const expected = `Bearer ${expectedSecret}`;
  const a = crypto.createHash("sha256").update(authHeader).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

const UPPER_ACRONYMS = new Set([
  "ai",
  "api",
  "cli",
  "llm",
  "llms",
  "mcp",
  "ocr",
  "pdf",
  "rag",
  "sdk",
  "sql",
  "stt",
  "tts",
  "ui",
  "ux",
]);

function formatToolDisplayName(rawName: string): string {
  const trimmed = rawName.trim();
  if (!trimmed) return "";

  // Keep names that already use deliberate mixed casing and have no slug separators.
  const hasMixedCase = /[a-z]/.test(trimmed) && /[A-Z]/.test(trimmed);
  const hasSeparator = /[-_]/.test(trimmed);
  if (hasMixedCase && !hasSeparator) {
    return trimmed.slice(0, 150);
  }

  return trimmed
    .split(/[\s\-_]+/)
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLowerCase();
      if (UPPER_ACRONYMS.has(lower)) return lower.toUpperCase();
      if (/^[a-z0-9]+$/i.test(word)) {
        return lower.charAt(0).toUpperCase() + lower.slice(1);
      }
      return word;
    })
    .join(" ")
    .slice(0, 150);
}

function normalizeUrl(value: string | null | undefined): string {
  const normalized = normalizeToolUrl(value);
  if (!normalized) return "";
  try {
    const parsed = new URL(normalized);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    const pathname = parsed.pathname.replace(/\/+$/, "");
    return `${host}${pathname}${parsed.search}`.toLowerCase();
  } catch {
    return "";
  }
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, cache: "no-store", signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchGitHubCandidates(): Promise<GitHubRepo[]> {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const query = encodeURIComponent(`topic:ai-tools created:>${since} stars:>20`);
  const endpoint = `https://api.github.com/search/repositories?q=${query}&sort=stars&order=desc&per_page=10`;

  const res = await fetchWithTimeout(
    endpoint,
    {
      headers: {
        "User-Agent": "StackBot-AI-Cron-Sync",
        Accept: "application/vnd.github+json",
      },
    },
    10_000
  );

  if (!res.ok) {
    throw new Error(`GitHub API error: ${res.status} ${res.statusText}`);
  }

  const data = (await res.json()) as { items?: GitHubRepo[] };
  return Array.isArray(data.items) ? data.items : [];
}

export async function GET(req: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim() ?? "";
  if (!cronSecret) {
    return NextResponse.json({ error: "CRON_SECRET is not configured" }, { status: 503 });
  }

  if (!isValidBearerToken(req.headers.get("authorization"), cronSecret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const adminApiKey = process.env.ADMIN_API_KEY?.trim() ?? "";
  if (!adminApiKey) {
    return NextResponse.json({ error: "ADMIN_API_KEY is not configured" }, { status: 503 });
  }

  const apiBase = (
    process.env.STACKATLAS_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    DEFAULT_REMOTE_API
  ).replace(/\/+$/, "");

  const adminHeaders = {
    "x-admin-key": adminApiKey,
    "Content-Type": "application/json",
  };

  let added = 0;
  let updated = 0;
  let skipped = 0;

  try {
    // 1. Load all tools (published + pending_review) for deduplication and auto-publishing.
    const existingRes = await fetchWithTimeout(
      `${apiBase}/api/admin/tools?status=all`,
      { headers: { "x-admin-key": adminApiKey } },
      12_000
    );
    if (!existingRes.ok) {
      throw new Error(`Failed to fetch existing tools (${existingRes.status})`);
    }
    const existingTools = (await existingRes.json()) as RemoteTool[];
    const toolsList = Array.isArray(existingTools) ? existingTools : [];

    const existingSlugs = new Set<string>();
    const existingUrls = new Set<string>();

    // 2. Auto-publish any pending_review tools (no manual draft step).
    for (const tool of toolsList) {
      if (tool.slug) existingSlugs.add(tool.slug.toLowerCase());
      const normUrl = normalizeUrl(tool.website_url);
      if (normUrl) existingUrls.add(normUrl);

      if (tool.status === "pending_review") {
        const patchRes = await fetchWithTimeout(
          `${apiBase}/api/admin/tools/${tool.id}/status`,
          {
            method: "PATCH",
            headers: adminHeaders,
            body: JSON.stringify({ status: "published" }),
          },
          8_000
        );
        if (patchRes.ok) {
          updated += 1;
          console.info(`[cron:sync-tools] auto-published id=${tool.id} slug=${tool.slug}`);
        } else {
          skipped += 1;
          console.warn(`[cron:sync-tools] failed to publish id=${tool.id} status=${patchRes.status}`);
        }
      }
    }

    // 3. Best-effort Gemini sync on Railway backend (auto_publish=true).
    try {
      const syncRes = await fetchWithTimeout(
        `${apiBase}/api/admin/sync-tools`,
        {
          method: "POST",
          headers: adminHeaders,
          body: JSON.stringify({ auto_publish: true }),
        },
        25_000
      );

      if (syncRes.ok) {
        const syncData = (await syncRes.json()) as GeminiSyncResponse;
        added += Number(syncData.added_count) || 0;
        skipped += Number(syncData.skipped_count) || 0;
        for (const item of syncData.added ?? []) {
          if (item.slug) existingSlugs.add(item.slug.toLowerCase());
          const itemUrl = normalizeUrl(item.website_url);
          if (itemUrl) existingUrls.add(itemUrl);
        }
      } else {
        console.warn(`[cron:sync-tools] backend gemini sync returned ${syncRes.status}; continuing with GitHub discovery`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[cron:sync-tools] backend gemini sync skipped: ${msg}`);
    }

    // 4. Discover new AI tools from GitHub and publish directly into MySQL via Railway API.
    const candidates = await fetchGitHubCandidates();

    for (const repo of candidates) {
      const rawName = String(repo.name ?? "").trim();
      const rawDescription = String(repo.description ?? "").replace(/\s+/g, " ").trim();
      const slug = slugify(rawName);
      const name = formatToolDisplayName(rawName);
      const normalizedUrl = normalizeToolUrl(repo.homepage) ?? normalizeToolUrl(repo.html_url);
      const websiteUrl = normalizedUrl ? normalizedUrl.slice(0, 255) : "";
      const normUrl = normalizeUrl(websiteUrl);

      // Quality gate: skip missing/short descriptions (< 25 chars) and invalid URLs.
      if (!name || !slug || rawDescription.length < 25 || !normalizedUrl || !normUrl || normalizedUrl.length > 255) {
        skipped += 1;
        continue;
      }

      if (existingSlugs.has(slug) || existingUrls.has(normUrl)) {
        skipped += 1;
        continue;
      }

      // Resolved for observability/logging; current MySQL tools table has no icon_url/logo_url columns.
      const iconUrl = getToolIconUrl(normalizedUrl, slug);

      const tagline = rawDescription.slice(0, 255);
      const description = rawDescription.slice(0, 20000);

      const createRes = await fetchWithTimeout(
        `${apiBase}/api/admin/tools`,
        {
          method: "POST",
          headers: adminHeaders,
          body: JSON.stringify({
            name,
            slug,
            tagline,
            description,
            website_url: websiteUrl,
            pricing_tier: "open_source",
            free_tier_limits: "Open-source (free to self-host or use locally)",
            starting_price: "$0",
            best_for: "Developers and AI builders exploring open-source tools",
            pros: ["Open-source on GitHub", `Gained ${repo.stargazers_count}+ stars recently`],
            cons: ["Newly discovered — review documentation and setup requirements"],
            task_slugs: ["coding"],
            is_featured: false,
          }),
        },
        10_000
      );

      if (createRes.ok) {
        added += 1;
        existingSlugs.add(slug);
        existingUrls.add(normUrl);
        console.info(`[cron:sync-tools] added slug=${slug} url=${websiteUrl} icon=${iconUrl ?? "none"}`);
      } else if (createRes.status === 409) {
        skipped += 1;
        existingSlugs.add(slug);
        existingUrls.add(normUrl);
      } else {
        skipped += 1;
        console.warn(`[cron:sync-tools] failed to insert slug=${slug} status=${createRes.status}`);
      }
    }

    return NextResponse.json({ added, updated, skipped });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Sync failed";
    console.error("[cron:sync-tools] error:", msg);
    return NextResponse.json({ error: msg, added, updated, skipped }, { status: 500 });
  }
}
