"use client";

import { useEffect, useState, type FormEvent } from "react";
import { m } from "framer-motion";
import { Bookmark, Check, Copy, Link2 } from "lucide-react";
import { buildStackForPrompt, getCuratedStacks, getToolById } from "@/lib/data";
import { EASE_OUT } from "@/lib/motion";
import {
  buildSavedStackKey,
  readSavedStacks,
  saveStackEntry,
} from "@/lib/savedStacks";
import type { CuratedStack } from "@/types/stackbot";
import { FreeTierBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { LogoTile } from "@/components/ui/LogoTile";

export function StackBuilderSection({ externalPrompt }: { externalPrompt?: string | null }) {
  const presets = getCuratedStacks();
  const [input, setInput] = useState(presets[0].prompt);
  const [stack, setStack] = useState<CuratedStack>(presets[0]);
  const [swaps, setSwaps] = useState<Record<number, string>>({});
  const [runId, setRunId] = useState(0);
  const [feedback, setFeedback] = useState<"copy" | "share" | "save" | "already" | null>(null);
  const [savedKeys, setSavedKeys] = useState<Set<string>>(new Set());

  useEffect(() => {
    const syncKeys = () => {
      const entries = readSavedStacks();
      setSavedKeys(new Set(entries.map((e) => buildSavedStackKey(e.title, e.tools))));
    };
    syncKeys();
    window.addEventListener("storage", syncKeys);
    return () => window.removeEventListener("storage", syncKeys);
  }, []);

  useEffect(() => {
    if (!externalPrompt) return;
    setInput(externalPrompt);
    setStack(buildStackForPrompt(externalPrompt));
    setSwaps({});
    setRunId((n) => n + 1);
  }, [externalPrompt]);

  function generate(goal: string) {
    setInput(goal);
    setStack(buildStackForPrompt(goal));
    setSwaps({});
    setRunId((n) => n + 1);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    generate(input.trim() || presets[0].prompt);
  }

  const resolvedNodes = stack.nodes.map((node) => {
    const activeId = swaps[node.step] ?? node.toolId;
    const tool = getToolById(activeId) ?? getToolById(node.toolId)!;
    const choices = [node.toolId, ...node.alternativeToolIds]
      .map((id) => getToolById(id))
      .filter((t): t is NonNullable<typeof t> => Boolean(t));
    return { node, tool, choices };
  });

  const totalCost = resolvedNodes.reduce((sum, item) => sum + item.tool.monthlyCostNumber, 0);
  const currentToolNames = resolvedNodes.map((n) => n.tool.name);
  const isCurrentSaved = savedKeys.has(buildSavedStackKey(stack.title, currentToolNames));

  function notify(kind: "copy" | "share" | "save" | "already") {
    setFeedback(kind);
    window.setTimeout(() => setFeedback(null), 1800);
  }

  function handleCopy() {
    const text = [
      `${stack.title} ($${totalCost}/mo)`,
      ...resolvedNodes.map(
        ({ node, tool }) => `${node.step}. ${node.role}: ${tool.name} — ${tool.freeLimitSummary}`
      ),
    ].join("\n");
    navigator.clipboard?.writeText(text).catch(() => {});
    notify("copy");
  }

  function handleShare() {
    const shareUrl = `${window.location.origin}/?stack=${encodeURIComponent(stack.id)}`;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    notify("share");
  }

  function handleSave() {
    const result = saveStackEntry({
      title: stack.title,
      prompt: stack.prompt,
      setupTime: stack.setupTime,
      tools: currentToolNames,
      steps: resolvedNodes.map(({ node, tool }) => ({
        step: node.step,
        role: node.role,
        tool: tool.name,
        note: node.note,
      })),
      totalCost,
    });
    setSavedKeys(
      new Set(result.stacks.map((e) => buildSavedStackKey(e.title, e.tools)))
    );
    notify(result.alreadyExists ? "already" : "save");
  }

  return (
    <section id="stack-builder" className="border-b border-line py-24 sm:py-32">
      <div className="mx-auto max-w-content px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">Stack Builder</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Compose a workflow from verified tools
          </h2>
          <p className="mt-3 text-base text-muted">
            Enter a task or pick a preset below. Swap any step with vetted alternatives and inspect the monthly total.
          </p>
        </div>

        {/* Input & 4 pre-filled example tasks */}
        <form onSubmit={handleSubmit} className="mt-8 rounded-card border border-line bg-surface p-4">
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <label htmlFor="builder-input" className="sr-only">
              Task to build a stack for
            </label>
            <input
              id="builder-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. Produce a podcast, Ship a SaaS MVP, Write a thesis"
              className="min-h-[44px] flex-1 rounded-control border border-line bg-canvas px-3.5 text-sm text-ink placeholder:text-muted focus:border-line-strong focus:outline-none"
            />
            <Button type="submit">Build stack</Button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] text-muted">Presets:</span>
            {presets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => generate(preset.prompt)}
                className={`min-h-[34px] rounded-control border px-3 py-1 text-xs font-medium transition-colors duration-150 ${
                  stack.id === preset.id
                    ? "border-ink bg-ink text-canvas"
                    : "border-line bg-canvas text-muted hover:border-line-strong hover:text-ink"
                }`}
              >
                {preset.prompt}
              </button>
            ))}
          </div>
        </form>

        {/* Horizontal workflow steps connected by thin SVG lines */}
        <div className="mt-6 rounded-card border border-line bg-surface p-5 sm:p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted">Workflow</span>
              <h3 className="text-lg font-semibold text-ink">{stack.title}</h3>
            </div>
            <span className="font-mono text-xs text-muted">{resolvedNodes.length} connected steps</span>
          </div>

          <div
            key={runId}
            className={`grid gap-4 sm:grid-cols-2 ${
              resolvedNodes.length === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"
            }`}
          >
            {resolvedNodes.map(({ node, tool, choices }, idx) => (
              <div key={node.step} className="relative flex items-stretch">
                <m.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.08, ease: EASE_OUT }}
                  className="flex w-full flex-col justify-between rounded-card border border-line bg-canvas p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-medium text-muted">
                        0{node.step} · {node.role}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-2.5">
                      <LogoTile brandKey={tool.brandKey} name={tool.name} size="sm" />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-ink">{tool.name}</div>
                        <div className="font-mono text-[11px] text-muted">{tool.monthlyPrice}</div>
                      </div>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-muted">{node.note}</p>
                  </div>

                  <div className="mt-4 space-y-2.5 border-t border-line pt-3">
                    <FreeTierBadge status={tool.freeTierStatus} label={tool.freeTierLabel} />

                    <div>
                      <label
                        htmlFor={`swap-${node.step}`}
                        className="block font-mono text-[10px] uppercase tracking-wider text-muted"
                      >
                        Swap tool
                      </label>
                      <select
                        id={`swap-${node.step}`}
                        value={tool.id}
                        onChange={(e) => setSwaps((prev) => ({ ...prev, [node.step]: e.target.value }))}
                        className="mt-1 min-h-[38px] w-full rounded-control border border-line bg-surface px-2.5 font-mono text-[11px] text-ink focus:border-line-strong focus:outline-none"
                      >
                        {choices.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.name} ({opt.freeTierLabel})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </m.div>

                {idx < resolvedNodes.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-4 top-1/2 z-10 hidden w-4 -translate-y-1/2 items-center justify-center lg:flex"
                  >
                    <svg viewBox="0 0 20 8" className="h-2 w-4 overflow-visible">
                      <m.line
                        x1="0"
                        y1="4"
                        x2="18"
                        y2="4"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        className="text-border-strong"
                        strokeDasharray="18"
                        initial={{ strokeDashoffset: 18 }}
                        animate={{ strokeDashoffset: 0 }}
                        transition={{ duration: 0.35, delay: idx * 0.08 + 0.12, ease: EASE_OUT }}
                      />
                    </svg>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Summary Row */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
            <div className="flex flex-wrap items-center gap-6 font-mono text-xs">
              <div>
                <span className="text-muted">Monthly cost: </span>
                <span className="font-semibold tabular-nums text-verified">${totalCost} / month</span>
              </div>
              <div>
                <span className="text-muted">Setup time: </span>
                <span className="font-semibold tabular-nums text-ink">{stack.setupTime}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" onClick={handleCopy} className="!min-h-[40px] px-3 text-xs">
                {feedback === "copy" ? (
                  <Check className="h-3.5 w-3.5 text-verified" strokeWidth={1.5} />
                ) : (
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                )}
                {feedback === "copy" ? "Copied" : "Copy stack"}
              </Button>
              <Button variant="secondary" onClick={handleShare} className="!min-h-[40px] px-3 text-xs">
                {feedback === "share" ? (
                  <Check className="h-3.5 w-3.5 text-verified" strokeWidth={1.5} />
                ) : (
                  <Link2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                )}
                {feedback === "share" ? "Link copied" : "Share link"}
              </Button>
              <Button
                onClick={handleSave}
                variant={isCurrentSaved ? "secondary" : "primary"}
                className="!min-h-[40px] px-3.5 text-xs"
              >
                {feedback === "save" || feedback === "already" || isCurrentSaved ? (
                  <Check className="h-3.5 w-3.5 text-verified" strokeWidth={1.5} />
                ) : (
                  <Bookmark className="h-3.5 w-3.5" strokeWidth={1.5} />
                )}
                {feedback === "already"
                  ? "Already saved"
                  : feedback === "save" || isCurrentSaved
                  ? "Saved"
                  : "Save"}
              </Button>
              {isCurrentSaved && (
                <a
                  href="/stacks/saved"
                  className="font-mono text-xs text-muted underline underline-offset-4 hover:text-ink"
                >
                  View saved
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
