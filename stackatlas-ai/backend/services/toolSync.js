import { Type } from "@google/genai";
import {
  cleanList,
  clip,
  generateWithFallback,
  HttpError,
  isHttpUrl,
  isQuotaError,
  normalizeWebsiteUrl,
  parseJsonFromResponse,
  PRICING_TIERS,
  slugify,
  toGeminiHttpError,
} from "../lib/validation.js";

const VALID_SYNC_STATUSES = new Set(["published", "pending_review"]);

const syncSchema = {
  type: Type.OBJECT,
  properties: {
    tools: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          slug: { type: Type.STRING },
          name: { type: Type.STRING },
          tagline: { type: Type.STRING },
          description: { type: Type.STRING },
          website_url: { type: Type.STRING },
          pricing_tier: { type: Type.STRING, enum: PRICING_TIERS },
          free_tier_limits: { type: Type.STRING, nullable: true },
          starting_price: { type: Type.STRING, nullable: true },
          best_for: { type: Type.STRING },
          pros: { type: Type.ARRAY, items: { type: Type.STRING } },
          cons: { type: Type.ARRAY, items: { type: Type.STRING } },
          task_slugs: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: [
          "slug",
          "name",
          "tagline",
          "description",
          "website_url",
          "pricing_tier",
          "best_for",
          "pros",
          "cons",
          "task_slugs",
        ],
      },
    },
  },
  required: ["tools"],
};

function extractGroundingSources(response) {
  const chunks = response?.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (!Array.isArray(chunks)) return [];
  const seen = new Set();
  const sources = [];
  for (const chunk of chunks) {
    const uri = chunk?.web?.uri;
    if (typeof uri !== "string" || !isHttpUrl(uri) || seen.has(uri)) continue;
    seen.add(uri);
    sources.push({
      title: clip(chunk?.web?.title || uri, 160),
      uri,
    });
  }
  return sources.slice(0, 12);
}

function isUnsupportedSearchSchemaError(err) {
  const msg = String(err?.message ?? "").toLowerCase();
  return (
    err?.status === 400 ||
    msg.includes("controlled generation") ||
    msg.includes("response_schema") ||
    msg.includes("responseschema") ||
    msg.includes("response_mime_type")
  );
}

async function isUrlReachable(url) {
  const probe = async (method) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(url, { method, redirect: "follow", signal: controller.signal });
      return res.status < 500;
    } finally {
      clearTimeout(timer);
    }
  };
  try {
    if (await probe("HEAD")) return true;
    return await probe("GET");
  } catch {
    return false;
  }
}

async function discoverToolsWithSearch({ ai, model, tasks, existingTools, allowUngrounded }) {
  const taskCatalog = tasks.map((t) => ({ slug: t.slug, name: t.name }));
  const existingSummary = existingTools.map((t) => `${t.name} (${t.slug}, ${t.website_url})`);

  const systemInstruction = [
    "You are a factual AI tool researcher for StackAtlas AI.",
    "Use Google Search to find 3 to 5 newly launched or currently trending real-world AI tools that are NOT already in the catalog.",
    "Cover different categories from the allowed task_slugs list.",
    "Use only verified official product websites and factual pricing/free-tier details found in search results.",
    "If free_tier_limits or starting_price cannot be confirmed, set that field to null rather than guessing.",
    "pricing_tier: free = completely free; freemium = permanent free plan plus paid tiers; paid = trial only or paid plans only; open_source = open-source or self-hostable at no cost.",
    "tagline must be concise (under 120 characters); description must be 2 to 3 clear sentences; best_for must be one short phrase.",
    "pros and cons must have 2 to 4 honest, specific items each.",
    "task_slugs must only use slugs from the provided allowed task list.",
  ].join(" ");

  const prompt =
    `Allowed task_slugs:\n${JSON.stringify(taskCatalog)}\n\n` +
    `Already in catalog (do NOT return any of these or their domains):\n${existingSummary.join("\n")}\n\n` +
    "Find 3 to 5 real-world newly launched or trending AI tools across these categories.";

  try {
    const response = await generateWithFallback({
      ai,
      model,
      contents: prompt,
      config: {
        systemInstruction,
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: syncSchema,
        temperature: 0.2,
      },
    });
    return {
      parsed: parseJsonFromResponse(response),
      groundingSources: extractGroundingSources(response),
      groundedSearch: true,
      warning: null,
    };
  } catch (err) {
    if (isQuotaError(err)) {
      if (!allowUngrounded) {
        throw new HttpError(
          429,
          "Google Search grounding quota exceeded on your Gemini API key (429 RESOURCE_EXHAUSTED). Enable billing in Google AI Studio, or pass {\"allow_ungrounded\":true} / set SYNC_ALLOW_UNGROUNDED=true in backend/.env."
        );
      }
      console.warn("Google Search grounding returned 429; falling back to ungrounded discovery with URL verification.");
      const response = await generateWithFallback({
        ai,
        model,
        contents: prompt,
        config: {
          systemInstruction: systemInstruction.replace("Use Google Search to find", "Identify"),
          responseMimeType: "application/json",
          responseSchema: syncSchema,
          temperature: 0.2,
        },
      });
      return {
        parsed: parseJsonFromResponse(response),
        groundingSources: [],
        groundedSearch: false,
        warning:
          "Google Search grounding quota was exceeded (429 RESOURCE_EXHAUSTED); candidates came from model knowledge with live URL reachability verification.",
      };
    }

    // Fallback for models/endpoints that disallow combining googleSearch with responseSchema in one call.
    if (!isUnsupportedSearchSchemaError(err)) throw err;

    const searchResponse = await generateWithFallback({
      ai,
      model,
      contents:
        `${prompt}\n\nFor each tool include: official name, exact homepage URL, pricing tier, ` +
        "free tier limits, starting price, best use cases, 2-4 pros, 2-4 cons, and matching task slugs.",
      config: {
        systemInstruction,
        tools: [{ googleSearch: {} }],
        temperature: 0.2,
      },
    });
    const researchText = typeof searchResponse?.text === "string" ? searchResponse.text.trim() : "";
    if (!researchText) throw new Error("Empty grounded search response from Gemini");

    const structuredResponse = await generateWithFallback({
      ai,
      model,
      contents:
        `Allowed task_slugs: ${JSON.stringify(taskCatalog.map((t) => t.slug))}\n\n` +
        `Extract the discovered tools from these grounded notes into the required JSON schema:\n\n${researchText}`,
      config: {
        systemInstruction:
          "Convert the provided grounded research notes into valid JSON matching the schema. Do not invent facts not present in the notes.",
        responseMimeType: "application/json",
        responseSchema: syncSchema,
        temperature: 0.1,
      },
    });

    return {
      parsed: parseJsonFromResponse(structuredResponse),
      groundingSources: extractGroundingSources(searchResponse),
      groundedSearch: true,
      warning: null,
    };
  }
}

function validateDiscoveredTool(raw, validTaskSlugs) {
  if (!raw || typeof raw !== "object") return { valid: false, reason: "Invalid tool object" };

  const name = clip(raw.name, 150);
  const slug = slugify(raw.slug) || slugify(name);
  const tagline = clip(raw.tagline, 255);
  const description = clip(raw.description, 20000);
  const websiteUrl = clip(raw.website_url, 255);
  const bestFor = clip(raw.best_for, 255);
  const pricingTier = raw.pricing_tier;

  if (!name || !slug) return { valid: false, reason: "Missing name or valid slug" };
  if (!tagline || !description || !bestFor) return { valid: false, reason: "Missing tagline, description, or best_for" };
  if (!isHttpUrl(websiteUrl)) return { valid: false, reason: `Invalid website_url: ${websiteUrl || "empty"}` };
  if (!PRICING_TIERS.includes(pricingTier)) return { valid: false, reason: `Invalid pricing_tier: ${pricingTier}` };

  const pros = cleanList(raw.pros, 6, 200);
  const cons = cleanList(raw.cons, 6, 200);
  if (!pros.length || !cons.length) return { valid: false, reason: "Missing pros or cons" };

  const rawTasks = Array.isArray(raw.task_slugs) ? raw.task_slugs : [];
  const taskSlugs = [...new Set(rawTasks.filter((s) => typeof s === "string" && validTaskSlugs.has(s.trim())).map((s) => s.trim()))];
  if (!taskSlugs.length) return { valid: false, reason: "No recognized task_slugs" };

  const freeTierLimits = typeof raw.free_tier_limits === "string" ? clip(raw.free_tier_limits, 255) || null : null;
  const startingPrice = typeof raw.starting_price === "string" ? clip(raw.starting_price, 80) || null : null;

  return {
    valid: true,
    tool: {
      slug,
      name,
      tagline,
      description,
      website_url: websiteUrl,
      pricing_tier: pricingTier,
      free_tier_limits: freeTierLimits,
      starting_price: startingPrice,
      best_for: bestFor,
      pros,
      cons,
      task_slugs: taskSlugs,
    },
  };
}

/**
 * Discovers 3-5 newly launched or trending AI tools via Gemini + Google Search,
 * deduplicates against MySQL by slug and website_url, and inserts new tools transactionally.
 */
export async function syncNewTools({ pool, ai, model, status = "pending_review", allowUngrounded = false }) {
  if (!ai) throw new HttpError(503, "Gemini is not configured on the server");
  if (!VALID_SYNC_STATUSES.has(status)) {
    throw new HttpError(400, "status must be 'published' or 'pending_review'");
  }

  const [taskRows] = await pool.query("SELECT id, slug, name FROM tasks ORDER BY id");
  if (!taskRows.length) throw new HttpError(500, "No tasks exist in database");

  const taskIdBySlug = new Map(taskRows.map((t) => [t.slug, t.id]));
  const validTaskSlugs = new Set(taskRows.map((t) => t.slug));

  const [existingRows] = await pool.query("SELECT slug, name, website_url FROM tools");
  const existingSlugs = new Set(existingRows.map((r) => String(r.slug).toLowerCase()));
  const existingUrls = new Set(existingRows.map((r) => normalizeWebsiteUrl(r.website_url)).filter(Boolean));

  let discovery;
  try {
    discovery = await discoverToolsWithSearch({
      ai,
      model,
      tasks: taskRows,
      existingTools: existingRows,
      allowUngrounded,
    });
  } catch (err) {
    if (process.env.NODE_ENV === "production") {
      console.error(
        "[tool-sync:discovery]",
        JSON.stringify({
          name: err?.name || "Error",
          code: err?.code,
          status: err?.status,
          message: String(err?.message ?? "Discovery failed").replace(/AIza[0-9A-Za-z_-]{20,}/g, "[REDACTED]"),
        })
      );
    } else {
      console.error("Tool sync discovery error:", err);
    }
    throw toGeminiHttpError(err, "The AI discovery service could not produce valid tool candidates. Please try again.");
  }

  const candidates = Array.isArray(discovery.parsed?.tools) ? discovery.parsed.tools : [];
  const added = [];
  const skipped = [];
  const source = discovery.groundedSearch ? "gemini_sync" : "gemini_ungrounded";

  for (const raw of candidates) {
    const check = validateDiscoveredTool(raw, validTaskSlugs);
    if (!check.valid) {
      skipped.push({
        name: clip(raw?.name, 150) || "Unknown",
        slug: slugify(raw?.slug || raw?.name) || null,
        website_url: clip(raw?.website_url, 255) || null,
        reason: check.reason,
      });
      continue;
    }

    const tool = check.tool;
    const normalizedUrl = normalizeWebsiteUrl(tool.website_url);
    if (existingSlugs.has(tool.slug)) {
      skipped.push({ name: tool.name, slug: tool.slug, website_url: tool.website_url, reason: "Duplicate slug" });
      continue;
    }
    if (normalizedUrl && existingUrls.has(normalizedUrl)) {
      skipped.push({ name: tool.name, slug: tool.slug, website_url: tool.website_url, reason: "Duplicate website_url" });
      continue;
    }
    if (!discovery.groundedSearch && !(await isUrlReachable(tool.website_url))) {
      skipped.push({ name: tool.name, slug: tool.slug, website_url: tool.website_url, reason: "Unreachable website_url" });
      continue;
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [result] = await conn.query(
        `INSERT INTO tools
           (slug, name, tagline, description, website_url, pricing_tier,
            free_tier_limits, starting_price, best_for, pros_json, cons_json, is_featured, status, source)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, FALSE, ?, ?)`,
        [
          tool.slug,
          tool.name,
          tool.tagline,
          tool.description,
          tool.website_url,
          tool.pricing_tier,
          tool.free_tier_limits,
          tool.starting_price,
          tool.best_for,
          JSON.stringify(tool.pros),
          JSON.stringify(tool.cons),
          status,
          source,
        ]
      );
      const toolId = result.insertId;
      const taskLinks = tool.task_slugs.map((s) => [toolId, taskIdBySlug.get(s)]);
      await conn.query("INSERT INTO tool_tasks (tool_id, task_id) VALUES ?", [taskLinks]);
      await conn.commit();

      existingSlugs.add(tool.slug);
      if (normalizedUrl) existingUrls.add(normalizedUrl);
      added.push({
        id: toolId,
        slug: tool.slug,
        name: tool.name,
        website_url: tool.website_url,
        pricing_tier: tool.pricing_tier,
        task_slugs: tool.task_slugs,
        status,
        source,
      });
    } catch (err) {
      await conn.rollback().catch(() => {});
      if (err?.code === "ER_DUP_ENTRY") {
        existingSlugs.add(tool.slug);
        skipped.push({ name: tool.name, slug: tool.slug, website_url: tool.website_url, reason: "Duplicate slug in DB" });
      } else {
        throw err;
      }
    } finally {
      conn.release();
    }
  }

  return {
    grounded_search: discovery.groundedSearch,
    ...(discovery.warning ? { warning: discovery.warning } : {}),
    status_assigned: status,
    discovered_count: candidates.length,
    added_count: added.length,
    skipped_count: skipped.length,
    added,
    skipped,
    grounding_sources: discovery.groundingSources,
  };
}
