"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { SavedStack, Tool } from "@/types/stackatlas";
import { ApiError, deleteStack, errorMessage, getStacks } from "@/lib/api";
import { MAX_COMPARE } from "@/lib/constants";
import { useFetch } from "@/hooks/useFetch";
import { removeWorkflowGuideForStack, useSavedWorkflowGuides } from "@/lib/workflowGuideStorage";
import { btnSecondary, EmptyState, ErrorBanner, SectionHeading, SkeletonCard } from "./ui";
import { WorkflowGuide } from "./WorkflowGuide";
import { CopyMarkdownButton } from "./CopyMarkdownButton";
import { buildSavedStackMarkdown } from "@/lib/markdownExport";

interface Props {
  refreshKey: number;
  toolsById: Map<number, Tool>;
  onOpenTool: (tool: Tool) => void;
  onCompare: (ids: number[]) => void;
  onNotice: (message: string) => void;
}

export function SavedStacks({ refreshKey, toolsById, onOpenTool, onCompare, onNotice }: Props) {
  const { data, loading, error, reload } = useFetch(String(refreshKey), (signal) => getStacks(signal));
  const [deletedIds, setDeletedIds] = useState<Set<number>>(new Set());
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const guidesByStack = useSavedWorkflowGuides();

  const stacks = (data ?? []).filter((s) => !deletedIds.has(s.id));

  async function handleDelete(stack: SavedStack) {
    setDeletingId(stack.id);
    setDeleteError(null);
    try {
      await deleteStack(stack.id);
    } catch (err) {
      // A 404 means it is already gone, which is the outcome the user wanted.
      if (!(err instanceof ApiError && err.status === 404)) {
        setDeleteError(errorMessage(err));
        setDeletingId(null);
        return;
      }
    }
    removeWorkflowGuideForStack(stack.id);
    setDeletedIds((prev) => new Set(prev).add(stack.id));
    setDeletingId(null);
    setConfirmId(null);
    onNotice(`Deleted stack “${stack.stack_name}”.`);
  }

  return (
    <section id="saved" aria-labelledby="saved-title" className="scroll-mt-24">
      <SectionHeading
        id="saved-title"
        eyebrow="Saved Stacks"
        title="Your saved stacks"
        subtitle="Stacks you saved from the Stack Finder or the comparison panel."
      />

      <div aria-busy={loading}>
        {deleteError && (
          <div className="mb-4">
            <ErrorBanner message={deleteError} />
          </div>
        )}
        {error ? (
          <ErrorBanner message={error} onRetry={reload} />
        ) : loading && data === undefined ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : stacks.length === 0 ? (
          <EmptyState
            title="No saved stacks yet"
            hint="Run the Stack Finder or compare a few tools, then save your stack."
          />
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence initial={false}>
              {stacks.map((stack) => (
                <motion.li
                  key={stack.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <h3 className="font-semibold text-slate-900">{stack.stack_name}</h3>
                  {stack.goal_description && (
                    <p className="mt-1 line-clamp-3 text-sm text-slate-600">{stack.goal_description}</p>
                  )}

                  <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`Tools in ${stack.stack_name}`}>
                    {stack.tool_ids.map((id) => {
                      const tool = toolsById.get(id);
                      return (
                        <li key={id}>
                          {tool ? (
                            <button
                              type="button"
                              onClick={() => onOpenTool(tool)}
                              className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 hover:bg-indigo-100 hover:text-indigo-800"
                            >
                              {tool.name}
                            </button>
                          ) : (
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                              Tool #{id}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>

                  <WorkflowGuide
                    steps={stack.workflow_guide ?? guidesByStack[stack.id]}
                    compact
                    defaultOpen={false}
                  />

                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                    <button
                      type="button"
                      disabled={stack.tool_ids.length < 2}
                      onClick={() => onCompare(stack.tool_ids)}
                      className={btnSecondary}
                    >
                      Compare tools
                    </button>
                    <CopyMarkdownButton
                      compact
                      label="Copy Guide as Markdown"
                      getMarkdown={() =>
                        buildSavedStackMarkdown({
                          stack,
                          toolsById,
                          workflowGuide: stack.workflow_guide ?? guidesByStack[stack.id],
                        })
                      }
                      onError={onNotice}
                    />
                    {stack.tool_ids.length > MAX_COMPARE && (
                      <span className="text-xs text-slate-500">First {MAX_COMPARE} only</span>
                    )}
                    {confirmId === stack.id ? (
                      <span className="ml-auto flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDelete(stack)}
                          disabled={deletingId === stack.id}
                          className="rounded-lg bg-rose-600 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
                        >
                          {deletingId === stack.id ? "Deleting…" : "Confirm delete"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmId(null)}
                          disabled={deletingId === stack.id}
                          className="text-sm text-slate-500 hover:text-slate-800"
                        >
                          Cancel
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmId(stack.id);
                          setDeleteError(null);
                        }}
                        aria-label={`Delete stack ${stack.stack_name}`}
                        className="ml-auto text-sm font-medium text-rose-600 hover:text-rose-700"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </section>
  );
}
