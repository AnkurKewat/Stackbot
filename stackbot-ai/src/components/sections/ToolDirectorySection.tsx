"use client";

import { useCallback, useMemo, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { ArrowUpRight, RefreshCw, Search, Star } from "lucide-react";
import { ALL_CATEGORIES, getTools } from "@/lib/data";
import { EASE_OUT } from "@/lib/motion";
import type { AiTool, ToolCategory } from "@/types/stackbot";
import { FreeTierBadge } from "@/components/ui/Badge";
import { hasBrandIcon } from "@/components/ui/LogoTile";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { normalizeToolUrl } from "@/lib/tool-icon";

interface ToolDirectorySectionProps {
  initialTools?: AiTool[];
  initialSource?: "mysql" | "fallback";
}

export function ToolDirectorySection({
  initialTools,
  initialSource = "fallback",
}: ToolDirectorySectionProps) {
  const [allTools, setAllTools] = useState<AiTool[]>(() =>
    initialTools && initialTools.length > 0 ? initialTools : getTools()
  );
  const [source, setSource] = useState<"mysql" | "fallback">(initialSource);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [category, setCategory] = useState<"All" | ToolCategory>("All");
  const [search, setSearch] = useState("");
  const [freeOnly, setFreeOnly] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setRefreshError(null);
    try {
      const res = await fetch("/api/tools", { cache: "no-store" });
      if (!res.ok) {
        let message = `Failed to refresh tools (HTTP ${res.status}).`;
        try {
          const errBody = (await res.json()) as { error?: unknown };
          if (typeof errBody?.error === "string" && errBody.error.trim()) {
            message = errBody.error;
          }
        } catch {
          // non-JSON error body
        }
        setRefreshError(message);
        return;
      }

      const data = (await res.json()) as {
        tools?: unknown;
        source?: "mysql" | "fallback";
      };

      if (Array.isArray(data?.tools) && data.tools.length > 0) {
        setAllTools(data.tools as AiTool[]);
        setSource(data.source === "mysql" ? "mysql" : "fallback");
      } else {
        setRefreshError("No tools were returned from the server. Keeping the existing list.");
      }
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? `Unable to refresh tools: ${err.message}`
          : "Unable to refresh tools right now. Please try again.";
      setRefreshError(msg);
    } finally {
      setRefreshing(false);
    }
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allTools
      .filter((t) => {
        if (category !== "All" && t.category !== category) return false;
        if (freeOnly && t.freeTierStatus === "paid_only") return false;
        if (q && !`${t.name} ${t.tagline} ${t.category}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        // Prioritize well-known verified tools with brand icons, valid URLs, and complete taglines.
        const aScore =
          (hasBrandIcon(a.brandKey) ? 4 : 0) +
          (normalizeToolUrl(a.url) ? 2 : 0) +
          (a.tagline.trim().length >= 25 ? 1 : 0);
        const bScore =
          (hasBrandIcon(b.brandKey) ? 4 : 0) +
          (normalizeToolUrl(b.url) ? 2 : 0) +
          (b.tagline.trim().length >= 25 ? 1 : 0);
        if (aScore !== bScore) return bScore - aScore;
        if (a.rating !== b.rating) return b.rating - a.rating;
        return a.name.localeCompare(b.name);
      });
  }, [allTools, category, freeOnly, search]);

  return (
    <section id="discover" className="border-b border-line py-24 sm:py-32">
      <div className="mx-auto max-w-content px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-muted">Directory Preview</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Browse verified tools by category
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search
                strokeWidth={1.5}
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by name or use case"
                aria-label="Search tool directory"
                className="min-h-[44px] w-60 rounded-control border border-line bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-muted focus:border-line-strong focus:outline-none"
              />
            </div>

            <button
              type="button"
              aria-pressed={freeOnly}
              onClick={() => setFreeOnly((v) => !v)}
              className={`min-h-[44px] rounded-control border px-3.5 text-xs font-medium transition-colors duration-150 ${
                freeOnly
                  ? "border-verified bg-verified-bg text-verified"
                  : "border-line bg-surface text-muted hover:border-line-strong hover:text-ink"
              }`}
            >
              Free tier only
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Category sidebar on desktop */}
          <aside className="lg:col-span-3" aria-label="Tool categories">
            <ul className="flex flex-wrap gap-1.5 lg:flex-col">
              {(["All", ...ALL_CATEGORIES] as const).map((cat) => {
                const count =
                  cat === "All"
                    ? allTools.length
                    : allTools.filter((t) => t.category === cat).length;
                const active = category === cat;
                return (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => setCategory(cat)}
                      aria-pressed={active}
                      className={`flex min-h-[40px] w-full items-center justify-between gap-3 rounded-control border px-3 py-1.5 text-left text-sm transition-colors duration-150 ${
                        active
                          ? "border-ink bg-ink font-medium text-canvas"
                          : "border-transparent bg-transparent text-muted hover:bg-surface-muted hover:text-ink"
                      }`}
                    >
                      <span>{cat}</span>
                      <span className="font-mono text-xs tabular-nums opacity-75">{count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Tool cards grid */}
          <div className="lg:col-span-9">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-muted">
              <div className="flex flex-wrap items-center gap-3">
                <span>
                  Showing <span className="tabular-nums text-ink">{filtered.length}</span> of {allTools.length} tools
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-control border border-line bg-surface px-2 py-0.5 text-[11px]">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      source === "mysql" ? "bg-verified" : "bg-muted"
                    }`}
                    aria-hidden="true"
                  />
                  {source === "mysql" ? "Live MySQL catalog" : "Local fallback catalog"}
                </span>
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="inline-flex items-center gap-1 text-ink underline underline-offset-4 disabled:opacity-60"
                >
                  <RefreshCw
                    className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  {refreshing ? "Refreshing..." : "Refresh"}
                </button>
              </div>
              {(category !== "All" || search || freeOnly) && (
                <button
                  type="button"
                  onClick={() => {
                    setCategory("All");
                    setSearch("");
                    setFreeOnly(false);
                  }}
                  className="text-ink underline underline-offset-4"
                >
                  Reset filters
                </button>
              )}
            </div>

            {refreshError && (
              <div
                role="alert"
                aria-live="polite"
                className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-control border border-fresh/30 bg-fresh-bg px-3.5 py-2.5 text-xs text-ink"
              >
                <p>{refreshError}</p>
                <button
                  type="button"
                  onClick={() => setRefreshError(null)}
                  className="font-semibold text-ink underline underline-offset-2"
                >
                  Dismiss
                </button>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {filtered.map((tool) => {
                  const safeUrl = normalizeToolUrl(tool.url);
                  return (
                    <m.article
                      key={tool.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2, ease: EASE_OUT }}
                      className="group flex flex-col justify-between rounded-card border border-line bg-surface p-4 transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-line-strong"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <ToolIcon
                              name={tool.name}
                              url={safeUrl}
                              brandKey={tool.brandKey}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <h3 className="truncate text-sm font-semibold text-ink">
                                {safeUrl ? (
                                  <a
                                    href={safeUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="transition-colors hover:underline"
                                  >
                                    {tool.name}
                                  </a>
                                ) : (
                                  tool.name
                                )}
                              </h3>
                              <span className="font-mono text-[11px] text-muted">{tool.category}</span>
                            </div>
                          </div>

                          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs tabular-nums text-muted">
                            <Star className="h-3.5 w-3.5 text-ink" strokeWidth={1.5} aria-hidden="true" />
                            {tool.rating.toFixed(1)}
                          </span>
                        </div>

                        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted">{tool.tagline}</p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
                        <FreeTierBadge status={tool.freeTierStatus} label={tool.freeTierLabel} />
                        {safeUrl && (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`Visit ${tool.name} website`}
                            className="inline-flex min-h-[32px] items-center gap-1 font-mono text-xs text-muted transition-colors duration-150 hover:text-ink"
                          >
                            Visit
                            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </m.article>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
