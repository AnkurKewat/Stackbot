"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import type { RecommendResponse, StackDraft, Tool } from "@/types/stackatlas";
import { errorMessage, isAbortError, recommendStack } from "@/lib/api";
import { EXAMPLE_GOALS, MAX_COMPARE } from "@/lib/constants";
import { btnPrimary, btnSecondary, Chip, ErrorBanner, inputCls, SectionHeading, Spinner } from "./ui";
import { WorkflowGuide } from "./WorkflowGuide";
import { CopyMarkdownButton } from "./CopyMarkdownButton";
import { buildRecommendedStackMarkdown } from "@/lib/markdownExport";

interface Props {
  toolsById: Map<number, Tool>;
  onOpenTool: (tool: Tool) => void;
  onSaveStack: (draft: StackDraft) => void;
  onCompare: (ids: number[]) => void;
}

const MAX_GOAL = 1000;

export function StackFinder({ toolsById, onOpenTool, onSaveStack, onCompare }: Props) {
  const [goal, setGoal] = useState("");
  const [freeOnly, setFreeOnly] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ goal: string; data: RecommendResponse } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = goal.trim();
    if (trimmed.length < 5 || loading) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await recommendStack({ goal: trimmed, free_only: freeOnly }, controller.signal);
      setResult({ goal: trimmed, data });
    } catch (err) {
      if (!isAbortError(err)) setError(errorMessage(err));
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  const recs = result?.data.recommendations ?? [];
  const ids = [...new Set(recs.map((r) => r.tool_id))];

  return (
    <section id="stack-finder" aria-labelledby="finder-title" className="scroll-mt-24">
      <SectionHeading
        id="finder-title"
        eyebrow="AI Stack Finder"
        title="Describe your goal, get a tool stack"
        subtitle="Recommendations are picked only from the tools in the StackAtlas catalog."
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <label htmlFor="goal" className="block text-sm font-medium text-slate-800">
              What do you want to get done?
            </label>
            <textarea
              id="goal"
              rows={4}
              maxLength={MAX_GOAL}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              aria-describedby="goal-hint"
              placeholder="e.g. Make a slide deck and voiceover for a product demo"
              className={`${inputCls} mt-1.5 resize-y`}
            />
            <p id="goal-hint" className="mt-1 text-xs text-slate-500">
              At least 5 characters · {goal.length}/{MAX_GOAL}
            </p>
          </div>

          <div className="flex flex-wrap gap-2" aria-label="Example goals" role="group">
            {EXAMPLE_GOALS.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => setGoal(example)}
                className="rounded-full bg-slate-100 px-3 py-1 text-left text-xs text-slate-600 hover:bg-slate-200"
              >
                {example}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={freeOnly}
              aria-labelledby="free-only-label"
              onClick={() => setFreeOnly((v) => !v)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                freeOnly ? "bg-indigo-600" : "bg-slate-300"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  freeOnly ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </button>
            <span id="free-only-label" className="text-sm text-slate-700">
              Free-friendly only <span className="text-slate-500">(free, freemium &amp; open source)</span>
            </span>
          </div>

          <button type="submit" disabled={loading || goal.trim().length < 5} className={`${btnPrimary} w-full`}>
            {loading ? "Building your stack…" : "Recommend a stack"}
          </button>
        </form>

        <div aria-live="polite" aria-busy={loading}>
          {loading && (
            <div className="rounded-2xl border border-slate-200 bg-white p-8">
              <Spinner label="Asking Gemini to build your stack" />
            </div>
          )}

          {error && <ErrorBanner message={error} />}

          {!loading && !error && !result && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              Your recommended stack will appear here.
            </div>
          )}

          {result && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <h3 className="text-xl font-bold text-slate-900">{result.data.stack_title}</h3>
              <p className="mt-2 text-slate-600">{result.data.overview}</p>

              <motion.ol
                initial="hidden"
                animate="show"
                variants={{ show: { transition: { staggerChildren: 0.08 } } }}
                className="mt-5 space-y-3"
              >
                {recs.map((rec, index) => {
                  const tool = toolsById.get(rec.tool_id);
                  return (
                    <motion.li
                      key={rec.tool_id}
                      variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="grid h-6 w-6 place-items-center rounded-full bg-indigo-600 text-xs font-bold text-white"
                        >
                          {index + 1}
                        </span>
                        {tool ? (
                          <button
                            type="button"
                            onClick={() => onOpenTool(tool)}
                            className="font-semibold text-slate-900 underline-offset-2 hover:text-indigo-700 hover:underline"
                          >
                            {rec.tool_name}
                          </button>
                        ) : (
                          <span className="font-semibold text-slate-900">{rec.tool_name}</span>
                        )}
                        <Chip>{rec.role_in_workflow}</Chip>
                      </div>
                      <p className="mt-2 text-sm text-slate-700">{rec.why_it_fits}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        <span className="font-medium">Pricing:</span> {rec.pricing_note}
                      </p>
                    </motion.li>
                  );
                })}
              </motion.ol>

              <WorkflowGuide steps={result.data.workflow_guide} defaultOpen />

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  className={btnPrimary}
                  onClick={() =>
                    onSaveStack({
                      name: result.data.stack_title,
                      goal: result.goal,
                      toolIds: ids,
                      workflowGuide: result.data.workflow_guide,
                    })
                  }
                >
                  Save this stack
                </button>
                <button
                  type="button"
                  className={btnSecondary}
                  disabled={ids.length < 2}
                  onClick={() => onCompare(ids)}
                >
                  Compare these tools
                </button>
                <CopyMarkdownButton
                  getMarkdown={() =>
                    buildRecommendedStackMarkdown({
                      stackTitle: result.data.stack_title,
                      overview: result.data.overview,
                      goal: result.goal,
                      recommendations: recs,
                      workflowGuide: result.data.workflow_guide,
                      toolsById,
                    })
                  }
                />
                {ids.length > MAX_COMPARE && (
                  <span className="text-xs text-slate-500">Comparison uses the first {MAX_COMPARE} tools.</span>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
