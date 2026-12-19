"use client";

import { useEffect, useState, useMemo, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { PricingFilter, Task, Tool } from "@/types/stackatlas";
import { errorMessage, getTasks, getTools, isAbortError } from "@/lib/api";
import { CATALOG_PAGE_SIZE, MAX_COMPARE, PRICING_FILTERS } from "@/lib/constants";
import { useDebounce } from "@/hooks/useDebounce";
import { useFetch } from "@/hooks/useFetch";
import { btnPrimary, btnSecondary, EmptyState, ErrorBanner, inputCls, SectionHeading, SkeletonCard } from "./ui";
import { ToolCard } from "./ToolCard";

interface Props {
  compareIds: number[];
  refreshKey?: number;
  onToggleCompare: (id: number) => void;
  onOpenTool: (tool: Tool) => void;
}

function FilterButton(props: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={props.active}
      onClick={props.onClick}
      className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
        props.active
          ? "bg-slate-900 text-white"
          : "bg-white text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-100"
      }`}
    >
      {props.children}
    </button>
  );
}

export function DiscoveryWorkspace({ compareIds, refreshKey = 0, onToggleCompare, onOpenTool }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [tasksError, setTasksError] = useState<string | null>(null);
  const [tasksReload, setTasksReload] = useState(0);

  const [activeTask, setActiveTask] = useState("");
  const [pricing, setPricing] = useState<PricingFilter>("all");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const filtersKey = JSON.stringify([activeTask, pricing, debouncedSearch, refreshKey]);
  const resetKey = JSON.stringify([activeTask, pricing, search.trim(), refreshKey]);

  const [pagination, setPagination] = useState<{ key: string; count: number }>({
    key: resetKey,
    count: CATALOG_PAGE_SIZE,
  });
  const visibleCount = pagination.key === resetKey ? pagination.count : CATALOG_PAGE_SIZE;

  const { data, loading, error, reload } = useFetch(filtersKey, (signal) =>
    getTools({ task: activeTask || undefined, pricing, search: debouncedSearch }, signal)
  );
  const tools = useMemo(() => data ?? [], [data]);

  const visibleTools = useMemo(() => tools.slice(0, visibleCount), [tools, visibleCount]);
  const hasMore = visibleCount < tools.length;
  const isExpanded = visibleCount > CATALOG_PAGE_SIZE && tools.length > CATALOG_PAGE_SIZE;
  const progressPct = tools.length > 0 ? Math.min(100, Math.round((visibleTools.length / tools.length) * 100)) : 0;

  useEffect(() => {
    const controller = new AbortController();
    getTasks(controller.signal)
      .then((res) => {
        setTasks(res);
        setTasksError(null);
      })
      .catch((err) => {
        if (!isAbortError(err)) setTasksError(errorMessage(err));
      });
    return () => controller.abort();
  }, [tasksReload, refreshKey]);

  const activeTaskInfo = tasks.find((t) => t.slug === activeTask);
  const hasFilters = activeTask !== "" || pricing !== "all" || search.trim() !== "";
  const compareFull = compareIds.length >= MAX_COMPARE;

  const countLabel = useMemo(() => {
    if (loading && tools.length === 0) return "Loading tools…";
    if (error) return "";
    if (hasFilters) {
      return `${tools.length} matching tool${tools.length === 1 ? "" : "s"}`;
    }
    return `${tools.length} AI tool${tools.length === 1 ? "" : "s"}`;
  }, [error, hasFilters, loading, tools.length]);

  function clearFilters() {
    setActiveTask("");
    setPricing("all");
    setSearch("");
  }

  function handleLoadMore() {
    setPagination({
      key: resetKey,
      count: Math.min(visibleCount + CATALOG_PAGE_SIZE, tools.length),
    });
  }

  function handleShowLess() {
    setPagination({ key: resetKey, count: CATALOG_PAGE_SIZE });
    document.getElementById("discover")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section id="discover" aria-labelledby="discover-title" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          id="discover-title"
          eyebrow="Discover"
          title="Find the right AI tool"
          subtitle="Filter by task and pricing, then add up to four tools to compare side by side."
        />
        {countLabel && !error && (
          <p
            aria-live="polite"
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" aria-hidden="true" />
            <span>{countLabel}</span>
            {compareIds.length > 0 && (
              <span className="border-l border-slate-200 pl-2 font-medium text-indigo-700">
                {compareIds.length}/{MAX_COMPARE} comparing
              </span>
            )}
          </p>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-full sm:max-w-md">
            <label htmlFor="tool-search" className="sr-only">
              Search tools
            </label>
            <input
              id="tool-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, tagline, or use case…"
              className={inputCls}
            />
          </div>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm font-medium text-indigo-600 underline-offset-2 hover:text-indigo-700 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>

        <nav aria-label="Filter by task" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          <FilterButton active={activeTask === ""} onClick={() => setActiveTask("")}>
            All tasks
          </FilterButton>
          {tasks.map((task) => (
            <FilterButton key={task.id} active={activeTask === task.slug} onClick={() => setActiveTask(task.slug)}>
              {task.name}
            </FilterButton>
          ))}
        </nav>
        {tasksError && <ErrorBanner message={tasksError} onRetry={() => setTasksReload((k) => k + 1)} />}
        {activeTaskInfo && <p className="text-sm text-slate-500">{activeTaskInfo.description}</p>}

        <div role="group" aria-label="Filter by pricing" className="flex flex-wrap gap-2">
          {PRICING_FILTERS.map((f) => (
            <FilterButton key={f.value} active={pricing === f.value} onClick={() => setPricing(f.value)}>
              {f.label}
            </FilterButton>
          ))}
        </div>
      </div>

      <div className="mt-6" aria-busy={loading}>
        {error ? (
          <ErrorBanner message={error} onRetry={reload} />
        ) : loading && tools.length === 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : tools.length === 0 ? (
          <EmptyState
            title="No tools match your filters"
            hint="Try a different task, pricing tier, or search term."
            action={
              hasFilters && (
                <button type="button" onClick={clearFilters} className={btnSecondary}>
                  Clear filters
                </button>
              )
            }
          />
        ) : (
          <>
            <ul
              className={`grid gap-5 transition-opacity sm:grid-cols-2 xl:grid-cols-3 ${loading ? "opacity-60" : ""}`}
            >
              <AnimatePresence initial={false}>
                {visibleTools.map((tool) => (
                  <motion.li
                    key={tool.id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ToolCard
                      tool={tool}
                      selected={compareIds.includes(tool.id)}
                      compareFull={compareFull}
                      onToggleCompare={onToggleCompare}
                      onOpen={onOpenTool}
                    />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>

            <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm sm:flex-row">
              <div className="w-full sm:w-auto sm:min-w-[220px]">
                <p className="text-center text-sm font-medium text-slate-600 sm:text-left">
                  Showing <span className="font-semibold text-slate-900">{visibleTools.length}</span> of{" "}
                  <span className="font-semibold text-slate-900">{tools.length}</span>{" "}
                  {tools.length === 1 ? "tool" : "tools"}
                </p>
                {tools.length > CATALOG_PAGE_SIZE && (
                  <div
                    className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={tools.length}
                    aria-valuenow={visibleTools.length}
                    aria-label="Catalog tools shown"
                  >
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                )}
              </div>

              {(hasMore || isExpanded) && (
                <div className="flex flex-wrap items-center justify-center gap-2.5 sm:justify-end">
                  {isExpanded && (
                    <button type="button" onClick={handleShowLess} className={btnSecondary}>
                      Show Less
                    </button>
                  )}
                  {hasMore && (
                    <button type="button" onClick={handleLoadMore} className={btnPrimary}>
                      Load More Tools
                    </button>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
