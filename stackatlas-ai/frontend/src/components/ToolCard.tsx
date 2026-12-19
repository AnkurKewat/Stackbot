"use client";

import type { Tool } from "@/types/stackatlas";
import { btnSecondary, Chip, PricingBadge } from "./ui";

interface ToolCardProps {
  tool: Tool;
  selected: boolean;
  compareFull: boolean;
  onToggleCompare: (id: number) => void;
  onOpen: (tool: Tool) => void;
}

export function ToolCard({ tool, selected, compareFull, onToggleCompare, onOpen }: ToolCardProps) {
  const disabled = !selected && compareFull;

  return (
    <article
      className={`flex h-full flex-col rounded-2xl border bg-white p-5 shadow-sm transition-shadow hover:shadow-md ${
        selected ? "border-indigo-500 ring-2 ring-indigo-200" : "border-slate-200"
      }`}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-slate-900">
            <button type="button" onClick={() => onOpen(tool)} className="text-left hover:text-indigo-700">
              {tool.name}
            </button>
          </h3>
          <p className="mt-1 text-sm text-slate-600">{tool.tagline}</p>
        </div>
        <PricingBadge tier={tool.pricing_tier} />
      </header>

      <dl className="mt-4 space-y-3 text-sm">
        <div>
          <dt className="font-medium text-slate-500">Best for</dt>
          <dd className="text-slate-800">{tool.best_for}</dd>
        </div>
        {tool.free_tier_limits && (
          <div>
            <dt className="font-medium text-slate-500">Free tier</dt>
            <dd className="text-slate-800">{tool.free_tier_limits}</dd>
          </div>
        )}
      </dl>

      {tool.tasks.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`${tool.name} tasks`}>
          {tool.tasks.map((task) => (
            <li key={task}>
              <Chip>{task}</Chip>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto flex gap-2 pt-5">
        <button type="button" onClick={() => onOpen(tool)} className={`${btnSecondary} flex-1`}>
          Details
        </button>
        <button
          type="button"
          aria-pressed={selected}
          disabled={disabled}
          title={disabled ? "You can compare up to 4 tools" : undefined}
          onClick={() => onToggleCompare(tool.id)}
          className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold shadow-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${
            selected
              ? "bg-indigo-600 text-white hover:bg-indigo-500"
              : "border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
          }`}
        >
          {selected ? "✓ Comparing" : "+ Compare"}
        </button>
      </div>
    </article>
  );
}
