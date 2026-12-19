"use client";

import { m } from "framer-motion";
import { getTools } from "@/lib/data";
import { REVEAL_VIEWPORT, sectionReveal } from "@/lib/motion";
import { LogoTile } from "@/components/ui/LogoTile";
import { DataTable } from "@/components/ui/Table";

const VERIFIED_IDS = ["gemini", "ollama", "cursor", "elevenlabs", "notebooklm", "midjourney"];

export function VerificationSection() {
  const allTools = getTools();
  const rows = VERIFIED_IDS.map((id) => allTools.find((t) => t.id === id)).filter(
    (t): t is NonNullable<typeof t> => Boolean(t)
  );

  return (
    <section id="verification" className="border-b border-line py-24 sm:py-32">
      <div className="mx-auto max-w-content px-4 sm:px-6">
        <m.div
          variants={sectionReveal}
          initial="hidden"
          whileInView="visible"
          viewport={REVEAL_VIEWPORT}
          className="grid gap-12 lg:grid-cols-12"
        >
          {/* Left 5 cols */}
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-wider text-muted">Free-tier verification</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Audited limits, not marketing claims.
            </h2>
            <p className="mt-4 text-base text-muted">
              Each product entry is checked against its live pricing table, signup flow, and export rules. When a
              provider shrinks credits or adds a card wall, the timestamped record updates within 24 hours.
            </p>

            <dl className="mt-6 space-y-3 border-t border-line pt-6 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Primary sources</dt>
                <dd className="font-mono text-xs text-ink">Pricing pages, docs, CLI repos</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Re-check cadence</dt>
                <dd className="font-mono text-xs text-ink">Every 24 hours</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Confidence requirement</dt>
                <dd className="font-mono text-xs text-ink">Numbered limit confirmed in source</dd>
              </div>
            </dl>

            {/* Legend */}
            <div className="mt-6 flex flex-wrap gap-4 rounded-control border border-line bg-surface px-4 py-3 font-mono text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-verified" aria-hidden="true" />
                Permanent free tier
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-muted" aria-hidden="true" />
                Capped / metered
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-fresh" aria-hidden="true" />
                Paid only
              </span>
            </div>
          </div>

          {/* Right 7 cols: Comparison Table */}
          <div className="lg:col-span-7">
            <DataTable caption="Free-tier verification audit across 6 tools">
              <thead className="border-b border-line bg-surface-muted font-mono text-[11px] uppercase tracking-wider text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Tool</th>
                  <th scope="col" className="px-4 py-3 font-medium">Free limit</th>
                  <th scope="col" className="px-4 py-3 font-medium">Resets</th>
                  <th scope="col" className="px-4 py-3 font-medium">Card req.</th>
                  <th scope="col" className="px-4 py-3 font-medium">Last verified</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((tool) => {
                  const dotCls =
                    tool.freeTierStatus === "verified_free"
                      ? "bg-verified"
                      : tool.freeTierStatus === "limited_free"
                      ? "bg-muted"
                      : "bg-fresh";
                  return (
                    <tr key={tool.id} className="hover:bg-surface-muted/40">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <LogoTile brandKey={tool.brandKey} name={tool.name} size="sm" />
                          <span className="font-medium text-ink">{tool.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted">{tool.freeLimitSummary}</td>
                      <td className="px-4 py-3.5 font-mono text-xs text-ink">{tool.resets}</td>
                      <td className="px-4 py-3.5 font-mono text-xs text-muted">
                        {tool.creditCardRequired ? "Yes" : "No"}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-muted">
                          <span className={`h-1.5 w-1.5 rounded-full ${dotCls}`} aria-hidden="true" />
                          {tool.lastVerified}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </DataTable>
          </div>
        </m.div>
      </div>
    </section>
  );
}
