"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import {
  deleteSavedStackEntry,
  readSavedStacks,
  type SavedStackEntry,
} from "@/lib/savedStacks";

export function SavedStacksView() {
  const [stacks, setStacks] = useState<SavedStackEntry[]>([]);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setStacks(readSavedStacks());
  }, []);

  function handleDelete(entry: SavedStackEntry) {
    const updated = deleteSavedStackEntry(entry.id);
    setStacks(updated);
    setConfirmId(null);
    if (expandedId === entry.id) setExpandedId(null);
    setNotice(`Removed “${entry.title}” from saved stacks.`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-muted">Library</p>
          <h1 className="mt-1 text-2xl font-semibold text-ink">My saved stacks</h1>
        </div>
        <LinkButton href="/#stack-builder">Build a new stack</LinkButton>
      </div>

      {notice && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-control border border-line bg-surface px-3.5 py-2 text-xs text-muted"
        >
          {notice}
        </p>
      )}

      {stacks.length === 0 ? (
        <div className="rounded-card border border-line bg-surface p-8 text-center">
          <p className="text-sm font-medium text-ink">No saved stacks yet</p>
          <p className="mt-1 text-xs text-muted">
            Save a workflow from the Stack Builder to keep it here for quick reference.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stacks.map((s) => {
            const hasSteps = Boolean(s.steps && s.steps.length > 0);
            const isExpanded = expandedId === s.id;
            return (
              <div key={s.id} className="flex flex-col rounded-card border border-line bg-surface p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-ink">{s.title}</h2>
                    {s.prompt && (
                      <p className="mt-1 text-xs text-muted">Goal: {s.prompt}</p>
                    )}
                  </div>
                  <div className="shrink-0 text-right font-mono text-xs">
                    <span className="text-verified">${s.totalCost ?? 0}/mo</span>
                    {s.setupTime && (
                      <div className="mt-0.5 text-[11px] text-muted">{s.setupTime}</div>
                    )}
                  </div>
                </div>

                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {s.tools.map((name) => (
                    <li
                      key={name}
                      className="rounded-control border border-line bg-surface-muted px-2 py-0.5 font-mono text-[11px] text-ink"
                    >
                      {name}
                    </li>
                  ))}
                </ul>

                {hasSteps && (
                  <div className="mt-3.5 rounded-control border border-line bg-canvas p-2.5">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedId(isExpanded ? null : s.id)}
                      className="flex w-full items-center justify-between gap-2 text-left font-mono text-[11px] font-medium text-ink"
                    >
                      <span>Stack info ({s.steps!.length} steps)</span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} aria-hidden="true" />
                      )}
                    </button>

                    {isExpanded && (
                      <ol className="mt-2.5 space-y-2 border-t border-line pt-2.5">
                        {s.steps!.map((st, idx) => (
                          <li key={`${st.step}-${idx}`} className="text-xs">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono text-[11px] font-semibold text-muted">
                                0{st.step || idx + 1}
                              </span>
                              <span className="font-medium text-ink">{st.role}</span>
                              <span className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted">
                                {st.tool}
                              </span>
                            </div>
                            {st.note && (
                              <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                                {st.note}
                              </p>
                            )}
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                )}

                <div className="mt-auto flex items-center justify-end gap-2 border-t border-line pt-3.5">
                  {confirmId === s.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDelete(s)}
                        className="min-h-[34px] rounded-control bg-fresh px-3 text-xs font-medium text-white transition-opacity hover:opacity-90"
                      >
                        Confirm delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmId(null)}
                        className="min-h-[34px] rounded-control border border-line px-2.5 text-xs text-muted hover:text-ink"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmId(s.id)}
                      aria-label={`Delete ${s.title}`}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-control border border-line px-2.5 text-xs text-muted transition-colors hover:border-line-strong hover:text-ink"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
