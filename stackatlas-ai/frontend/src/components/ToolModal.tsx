"use client";

import type { ReactNode } from "react";
import type { Tool } from "@/types/stackatlas";
import { BulletList, btnPrimary, btnSecondary, Chip, PricingBadge } from "./ui";
import { Modal } from "./Modal";
import { safeExternalUrl } from "@/lib/markdownExport";

interface ToolModalProps {
  open: boolean;
  tool: Tool | null;
  inCompare: boolean;
  compareFull: boolean;
  onToggleCompare: (id: number) => void;
  onClose: () => void;
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-1 text-sm text-slate-800">{children}</dd>
    </div>
  );
}

export function ToolModal({ open, tool, inCompare, compareFull, onToggleCompare, onClose }: ToolModalProps) {
  return (
    <Modal open={open && tool !== null} onClose={onClose} labelledBy="tool-modal-title">
      {tool && (
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="tool-modal-title" className="text-2xl font-bold text-slate-900">
                  {tool.name}
                </h2>
                <PricingBadge tier={tool.pricing_tier} />
                {tool.is_featured && <Chip>★ Featured</Chip>}
              </div>
              <p className="mt-1 text-slate-600">{tool.tagline}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close tool details"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              ✕
            </button>
          </div>

          <p className="mt-5 leading-relaxed text-slate-700">{tool.description}</p>

          <dl className="mt-6 grid gap-3 sm:grid-cols-2">
            <Fact label="Starting price">{tool.starting_price ?? "Not listed"}</Fact>
            <Fact label="Free tier limits">{tool.free_tier_limits ?? "No free tier listed"}</Fact>
            <Fact label="Best for">{tool.best_for}</Fact>
            <Fact label="Tasks">
              <span className="flex flex-wrap gap-1.5">
                {tool.tasks.map((t) => (
                  <Chip key={t}>{t}</Chip>
                ))}
              </span>
            </Fact>
          </dl>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <section aria-labelledby="pros-heading">
              <h3 id="pros-heading" className="mb-2 font-semibold text-slate-900">
                Pros
              </h3>
              <BulletList items={tool.pros} tone="pro" />
            </section>
            <section aria-labelledby="cons-heading">
              <h3 id="cons-heading" className="mb-2 font-semibold text-slate-900">
                Cons
              </h3>
              <BulletList items={tool.cons} tone="con" />
            </section>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            {safeExternalUrl(tool.website_url) && (
              <a
                href={safeExternalUrl(tool.website_url)!}
                target="_blank"
                rel="noopener noreferrer"
                className={btnPrimary}
              >
                Visit website <span aria-hidden="true">↗</span>
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => onToggleCompare(tool.id)}
              disabled={!inCompare && compareFull}
              aria-pressed={inCompare}
              className={btnSecondary}
            >
              {inCompare ? "Remove from comparison" : compareFull ? "Comparison full (4)" : "Add to comparison"}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
