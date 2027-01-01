import type {
  AiTool,
  FreeTierStatus,
  LaunchFeedItem,
  ToolCategory,
} from "@/types/stackbot";
import { getLaunches, getTools } from "@/lib/data";
import { getToolIconUrl, normalizeToolUrl } from "@/lib/tool-icon";

export interface BackendToolRecord {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  description?: string | null;
  website_url?: string | null;
  pricing_tier: "free" | "freemium" | "paid" | "open_source" | string;
  free_tier_limits?: string | null;
  starting_price?: string | null;
  best_for?: string | null;
  status?: string;
  source?: string;
  created_at?: string;
  is_featured?: boolean;
  task_slugs?: string[];
}

export interface LiveToolsPayload {
  tools: AiTool[];
  launches: LaunchFeedItem[];
  source: "mysql" | "fallback";
}

const TASK_SLUG_TO_CATEGORY: Record<string, ToolCategory> = {
  coding: "Coding",
  "video-editing": "Video",
  "voice-audio": "Audio",
  "image-design": "Design",
  writing: "Writing",
  research: "Research",
  automation: "Automation",
  presentations: "Presentations",
};

const SLUG_BRAND_ALIASES: Record<string, string> = {
  chatgpt: "openai",
  openai: "openai",
  claude: "anthropic",
  gemini: "googlegemini",
  "google-gemini": "googlegemini",
  perplexity: "perplexity",
  cursor: "cursor",
  v0: "vercel",
  "vercel-v0": "vercel",
  "github-copilot": "githubcopilot",
  ollama: "ollama",
  midjourney: "midjourney",
  ideogram: "ideogram",
  "canva-ai": "canva",
  canva: "canva",
  runway: "runway",
  descript: "descript",
  capcut: "capcut",
  elevenlabs: "elevenlabs",
  suno: "suno",
  gamma: "gamma",
  notebooklm: "notebooklm",
  n8n: "n8n",
  zapier: "zapier",
  "notion-ai": "notion",
  notion: "notion",
  mistral: "mistral",
  "mistral-le-chat": "mistral",
  "stable-diffusion": "stability",
  "stability-ai": "stability",
  huggingface: "huggingface",
  "hugging-face": "huggingface",
  figma: "figma",
  replit: "replit",
  grammarly: "grammarly",
};

const CATEGORY_PRIORITY: string[] = [
  "coding",
  "video-editing",
  "voice-audio",
  "image-design",
  "presentations",
  "automation",
  "research",
  "writing",
];

function mapCategory(taskSlugs: string[] = []): ToolCategory {
  for (const slug of CATEGORY_PRIORITY) {
    if (taskSlugs.includes(slug) && TASK_SLUG_TO_CATEGORY[slug]) {
      return TASK_SLUG_TO_CATEGORY[slug];
    }
  }
  for (const slug of taskSlugs) {
    if (TASK_SLUG_TO_CATEGORY[slug]) return TASK_SLUG_TO_CATEGORY[slug];
  }
  return "Research";
}

function mapPricing(tier: string, startingPrice?: string | null): {
  status: FreeTierStatus;
  label: string;
  costNumber: number;
} {
  switch (tier) {
    case "free":
      return { status: "verified_free", label: "Verified free", costNumber: 0 };
    case "open_source":
      return { status: "verified_free", label: "Open source", costNumber: 0 };
    case "freemium":
      return { status: "limited_free", label: "Limited", costNumber: 0 };
    case "paid": {
      const match = startingPrice?.match(/\$(\d+)/);
      return {
        status: "paid_only",
        label: "Paid",
        costNumber: match ? Number(match[1]) : 20,
      };
    }
    default:
      return { status: "limited_free", label: "Limited", costNumber: 0 };
  }
}

function formatVerifiedTimestamp(iso?: string): string {
  if (!iso) return "Synced today";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Synced today";
  return d.toISOString().slice(0, 10);
}

function formatRelativeAgo(iso?: string): string {
  if (!iso) return "recently";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "recently";
  const diffMs = Math.max(0, Date.now() - d.getTime());
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function mapBackendToolsToStackBot(records: BackendToolRecord[]): LiveToolsPayload {
  const localTools = getTools();
  const localLaunches = getLaunches();

  const localBySlug = new Map<string, AiTool>();
  const localByName = new Map<string, AiTool>();
  for (const t of localTools) {
    localBySlug.set(t.slug.toLowerCase(), t);
    localByName.set(t.name.toLowerCase(), t);
  }

  const mapped: AiTool[] = records.map((row) => {
    const slugLower = row.slug.toLowerCase();
    const localMatch =
      localBySlug.get(slugLower) || localByName.get(row.name.toLowerCase());
    const pricing = mapPricing(row.pricing_tier, row.starting_price);
    const category = localMatch?.category ?? mapCategory(row.task_slugs);
    const brandKey =
      localMatch?.brandKey ??
      SLUG_BRAND_ALIASES[slugLower] ??
      slugLower;

      const normalizedUrl =
        normalizeToolUrl(row.website_url) ?? normalizeToolUrl(localMatch?.url) ?? "";
      return {
        id: localMatch?.id ?? row.slug,
        slug: row.slug,
        name: row.name,
        brandKey,
        tagline: row.tagline || row.best_for || row.description || "AI productivity tool",
        category,
        rating: localMatch?.rating ?? (row.is_featured ? 4.8 : 4.6),
        freeTierStatus: pricing.status,
        freeTierLabel: pricing.label,
        freeLimitSummary:
          row.free_tier_limits || localMatch?.freeLimitSummary || "Check provider plan details",
        resets: localMatch?.resets ?? (pricing.status === "paid_only" ? "Paid plan" : "Monthly / Daily"),
        creditCardRequired:
          localMatch?.creditCardRequired ?? (pricing.status === "paid_only"),
        lastVerified: formatVerifiedTimestamp(row.created_at),
        monthlyPrice: row.starting_price || localMatch?.monthlyPrice || "$0 free tier",
        monthlyCostNumber: pricing.costNumber,
        url: normalizedUrl,
        iconUrl: getToolIconUrl(normalizedUrl, brandKey),
      };
  });

  // Build launch feed: newest auto-discovered tools first, followed by curated launch feed
  const discovered = records
    .filter((r) => r.source && r.source !== "curated")
    .sort((a, b) => {
      const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
      const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
      return tb - ta;
    })
    .slice(0, 8)
    .map((row): LaunchFeedItem => {
      const slugLower = row.slug.toLowerCase();
      const pricing = mapPricing(row.pricing_tier, row.starting_price);
      const localMatch = localBySlug.get(slugLower) || localByName.get(row.name.toLowerCase());
      return {
        id: `live-${row.slug}`,
        name: row.name,
        brandKey: localMatch?.brandKey ?? SLUG_BRAND_ALIASES[slugLower] ?? slugLower,
        description: row.tagline || row.best_for || "Newly discovered AI tool",
        category: mapCategory(row.task_slugs),
        launchedAgo: formatRelativeAgo(row.created_at),
        isNew: true,
        freeTierStatus: pricing.status,
        limitText: row.free_tier_limits || row.starting_price || pricing.label,
        url: normalizeToolUrl(row.website_url) ?? normalizeToolUrl(localMatch?.url) ?? undefined,
      };
    });

  const seenNames = new Set(discovered.map((d) => d.name.toLowerCase()));
  const launches = [
    ...discovered,
    ...localLaunches
      .filter((l) => !seenNames.has(l.name.toLowerCase()))
      .map((l) => {
        const localMatch =
          localBySlug.get(l.brandKey.toLowerCase()) || localByName.get(l.name.toLowerCase());
        const resolvedUrl = normalizeToolUrl(l.url ?? localMatch?.url);
        return resolvedUrl ? { ...l, url: resolvedUrl } : l;
      }),
  ];

  return {
    tools: mapped,
    launches,
    source: "mysql",
  };
}

export async function fetchLiveStackBotTools(): Promise<LiveToolsPayload> {
  const apiUrl = (
    process.env.STACKATLAS_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000"
  ).replace(/\/+$/, "");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);

  try {
    const res = await fetch(`${apiUrl}/api/tools`, {
      cache: "no-store",
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as BackendToolRecord[];
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error("Empty tool list");
    }
    return mapBackendToolsToStackBot(data);
  } catch {
    return {
      tools: getTools(),
      launches: getLaunches(),
      source: "fallback",
    };
  } finally {
    clearTimeout(timer);
  }
}
