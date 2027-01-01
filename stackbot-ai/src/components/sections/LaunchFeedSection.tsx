"use client";

import { useMemo, useState } from "react";
import { m } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { getLaunches, getTools } from "@/lib/data";
import { REVEAL_VIEWPORT, sectionReveal } from "@/lib/motion";
import { normalizeToolUrl } from "@/lib/tool-icon";
import type { LaunchFeedItem, ToolCategory } from "@/types/stackbot";
import { FreeTierBadge, NewBadge } from "@/components/ui/Badge";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { Tabs, type TabOption } from "@/components/ui/Tabs";

type FeedFilter = "All" | ToolCategory;

const FEED_TABS: TabOption<FeedFilter>[] = [
  { id: "All", label: "All launches" },
  { id: "Coding", label: "Coding" },
  { id: "Research", label: "Research" },
  { id: "Video", label: "Video" },
  { id: "Audio", label: "Audio" },
  { id: "Design", label: "Design" },
  { id: "Automation", label: "Automation" },
];

export function LaunchFeedSection({
  initialLaunches,
}: {
  initialLaunches?: LaunchFeedItem[];
}) {
  const launches = useMemo(
    () => (initialLaunches && initialLaunches.length > 0 ? initialLaunches : getLaunches()),
    [initialLaunches]
  );
  const localUrlByName = useMemo(() => {
    const map = new Map<string, string>();
    for (const t of getTools()) {
      const normalized = normalizeToolUrl(t.url);
      if (normalized) map.set(t.name.toLowerCase(), normalized);
    }
    return map;
  }, []);
  const [filter, setFilter] = useState<FeedFilter>("All");

  const visible = useMemo(() => {
    return filter === "All" ? launches : launches.filter((item) => item.category === filter);
  }, [launches, filter]);

  return (
    <section id="launches" className="border-b border-line py-24 sm:py-32">
      <div className="mx-auto max-w-content px-4 sm:px-6">
        <m.div
          variants={sectionReveal}
          initial="hidden"
          whileInView="visible"
          viewport={REVEAL_VIEWPORT}
          className="flex flex-wrap items-end justify-between gap-6"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-muted">Live Launch Feed</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Recent tool releases &amp; tier updates
            </h2>
          </div>

          <Tabs
            items={FEED_TABS}
            value={filter}
            onChange={setFilter}
            ariaLabel="Filter launch feed by category"
          />
        </m.div>

        <div className="mt-8 overflow-hidden rounded-card border border-line bg-surface">
          <div className="hidden grid-cols-12 border-b border-line bg-surface-muted px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider text-muted md:grid">
            <span className="col-span-4">Tool</span>
            <span className="col-span-4">Update</span>
            <span className="col-span-2">Category</span>
            <span className="col-span-2 text-right">Free Tier</span>
          </div>

          <ul className="divide-y divide-line">
            {visible.map((item) => {
              const safeUrl = normalizeToolUrl(
                item.url ?? localUrlByName.get(item.name.toLowerCase())
              );
              return (
                <m.li
                  key={item.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.25 }}
                  className="grid items-center gap-3 px-4 py-3.5 transition-colors duration-150 hover:bg-surface-muted/50 md:grid-cols-12"
                >
                  <div className="flex items-center gap-3 md:col-span-4">
                    <ToolIcon
                      name={item.name}
                      url={safeUrl}
                      brandKey={item.brandKey}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {safeUrl ? (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex min-w-0 items-center gap-1 text-sm font-medium text-ink transition-colors hover:underline"
                          >
                            <span className="truncate">{item.name}</span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 shrink-0 text-muted"
                              strokeWidth={1.5}
                              aria-hidden="true"
                            />
                          </a>
                        ) : (
                          <span className="truncate text-sm font-medium text-ink">{item.name}</span>
                        )}
                        {item.isNew && <NewBadge />}
                      </div>
                      <span className="font-mono text-[11px] text-muted">launched {item.launchedAgo}</span>
                    </div>
                  </div>

                  <p className="text-sm text-muted md:col-span-4">{item.description}</p>

                  <div className="flex items-center gap-2 md:col-span-2">
                    <span className="rounded-control border border-line px-2 py-0.5 font-mono text-[11px] text-muted">
                      {item.category}
                    </span>
                  </div>

                  <div className="flex flex-col items-start gap-1 md:col-span-2 md:items-end">
                    <FreeTierBadge status={item.freeTierStatus} />
                    <span className="font-mono text-[11px] text-muted">{item.limitText}</span>
                  </div>
                </m.li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
