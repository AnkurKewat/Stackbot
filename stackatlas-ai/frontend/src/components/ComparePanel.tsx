"use client";

import type { ReactNode } from "react";
import type { Tool } from "@/types/stackatlas";
import { compareTools } from "@/lib/api";
import { useFetch } from "@/hooks/useFetch";
import { BulletList, btnPrimary, btnSecondary, Chip, ErrorBanner, PricingBadge, Spinner } from "./ui";
import { Modal } from "./Modal";
import { safeExternalUrl } from "@/lib/markdownExport";

interface Props {
  open: boolean;
  ids: number[];
  onClose: () => void;
  onRemove: (id: number) => void;
  onClear: () => void;
  onSave: () => void;
}

const ROWS: { label: string; render: (t: Tool) => ReactNode }[] = [
  { label: "Pricing", render: (t) => <PricingBadge tier={t.pricing_tier} /> },
  { label: "Starting price", render: (t) => t.starting_price ?? "Not listed" },
  { label: "Free tier", render: (t) => t.free_tier_limits ?? "None listed" },
  { label: "Best for", render: (t) => t.best_for },
  {
    label: "Tasks",
    render: (t) => (
      <span className="flex flex-wrap gap-1">
        {t.tasks.map((n) => (
          <Chip key={n}>{n}</Chip>
        ))}
      </span>
    ),
  },
  { label: "Pros", render: (t) => <BulletList items={t.pros} tone="pro" /> },
  { label: "Cons", render: (t) => <BulletList items={t.cons} tone="con" /> },
  {
    label: "Website",
    render: (t) => {
      const safeUrl = safeExternalUrl(t.website_url);
      if (!safeUrl) return <span className="text-slate-400">Not listed</span>;
      return (
        <a
          href={safeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-indigo-600 hover:underline"
        >
          Visit <span aria-hidden="true">↗</span>
          <span className="sr-only">{t.name} (opens in a new tab)</span>
        </a>
      );
    },
  },
];

export function ComparePanel({ open, ids, onClose, onRemove, onClear, onSave }: Props) {
  const key = ids.join(",");
  const { data, loading, error, reload } = useFetch(
    key,
    (signal) => compareTools(ids, signal),
    open && ids.length >= 2
  );

  const tools = ids.map((id) => (data ?? []).find((t) => t.id === id)).filter((t): t is Tool => Boolean(t));

  return (
    <Modal open={open} onClose={onClose} labelledBy="compare-title" variant="right">
      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 id="compare-title" className="text-2xl font-bold text-slate-900">
              Compare tools
            </h2>
            <p className="mt-1 text-sm text-slate-500">Side-by-side view of up to 4 tools.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={onSave} disabled={ids.length < 2} className={btnPrimary}>
            Save as stack
          </button>
          <button type="button" onClick={onClear} disabled={ids.length === 0} className={btnSecondary}>
            Clear all
          </button>
        </div>

        <div className="mt-6" aria-busy={loading}>
          {ids.length < 2 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              Select at least 2 tools to compare them.
            </p>
          ) : error ? (
            <ErrorBanner message={error} onRetry={reload} />
          ) : (
            <>
              {loading && tools.length < ids.length && <Spinner label="Loading comparison" />}
              {tools.length > 0 && (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                    <caption className="sr-only">Side-by-side comparison of the selected AI tools</caption>
                    <thead className="bg-slate-50">
                      <tr>
                        <th scope="col" className="w-28 p-3 text-xs font-semibold uppercase text-slate-500">
                          Attribute
                        </th>
                        {tools.map((t) => (
                          <th key={t.id} scope="col" className="p-3 align-top">
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-semibold text-slate-900">{t.name}</span>
                              <button
                                type="button"
                                onClick={() => onRemove(t.id)}
                                aria-label={`Remove ${t.name} from comparison`}
                                className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                              >
                                ✕
                              </button>
                            </div>
                            <p className="mt-1 text-xs font-normal text-slate-500">{t.tagline}</p>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {ROWS.map((row) => (
                        <tr key={row.label} className="border-t border-slate-200">
                          <th scope="row" className="p-3 align-top text-xs font-semibold uppercase text-slate-500">
                            {row.label}
                          </th>
                          {tools.map((t) => (
                            <td key={t.id} className="p-3 align-top text-slate-800">
                              {row.render(t)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}
