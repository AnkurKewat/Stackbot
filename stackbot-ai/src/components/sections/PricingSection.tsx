"use client";

import { useState } from "react";
import { Check, Minus } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/Table";

const PLANS = [
  {
    id: "free",
    name: "Free",
    monthly: 0,
    yearly: 0,
    summary: "For individuals checking real free tiers and composing occasional stacks.",
    cta: "Start for free",
    recommended: false,
  },
  {
    id: "pro",
    name: "Pro",
    monthly: 12,
    yearly: 9,
    summary: "For builders and creators tracking credit changes and exporting workflows.",
    cta: "Get Pro",
    recommended: true,
  },
  {
    id: "team",
    name: "Team",
    monthly: 29,
    yearly: 24,
    summary: "For product and research teams sharing verified tool standards and API feeds.",
    cta: "Contact for Team",
    recommended: false,
  },
];

const MATRIX_ROWS = [
  { feature: "Full verified directory (2,400+ tools)", free: true, pro: true, team: true },
  { feature: "Stack Builder generations", free: "10 / day", pro: "Unlimited", team: "Unlimited" },
  { feature: "Pricing & free-limit change alerts", free: false, pro: true, team: true },
  { feature: "Markdown, JSON & shareable stack exports", free: "Basic", pro: true, team: true },
  { feature: "JSON REST API & webhook access", free: false, pro: false, team: "Included (5 seats)" },
];

function CellValue({ val }: { val: boolean | string }) {
  if (val === true) return <Check className="h-4 w-4 text-verified" strokeWidth={1.5} aria-label="Included" />;
  if (val === false) return <Minus className="h-4 w-4 text-muted" strokeWidth={1.5} aria-label="Not included" />;
  return <span className="font-mono text-xs text-ink">{val}</span>;
}

export function PricingSection() {
  const [yearly, setYearly] = useState(true);

  return (
    <section id="pricing" className="border-b border-line py-24 sm:py-32">
      <div className="mx-auto max-w-content px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-muted">Pricing</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Predictable pricing, billed cleanly
            </h2>
          </div>

          <div
            role="group"
            aria-label="Billing interval"
            className="inline-flex rounded-control border border-line bg-surface-muted p-1"
          >
            <button
              type="button"
              onClick={() => setYearly(false)}
              className={`min-h-[38px] rounded-[6px] px-3.5 text-xs font-medium transition-colors duration-150 ${
                !yearly ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setYearly(true)}
              className={`min-h-[38px] rounded-[6px] px-3.5 text-xs font-medium transition-colors duration-150 ${
                yearly ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
              }`}
            >
              Yearly <span className="font-mono text-[11px] text-verified">-25%</span>
            </button>
          </div>
        </div>

        {/* 3 Plan headers */}
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {PLANS.map((plan) => {
            const price = yearly ? plan.yearly : plan.monthly;
            return (
              <div
                key={plan.id}
                className={`flex flex-col justify-between rounded-card bg-surface p-6 ${
                  plan.recommended ? "border border-ink" : "border border-line"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-ink">{plan.name}</h3>
                    {plan.recommended && (
                      <span className="rounded-control border border-line bg-surface-muted px-2 py-0.5 font-mono text-[11px] text-ink">
                        Recommended
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-semibold tabular-nums text-ink">${price}</span>
                    <span className="font-mono text-xs text-muted">/ month</span>
                  </div>
                  <p className="mt-3 text-sm text-muted">{plan.summary}</p>
                </div>

                <div className="mt-6">
                  <LinkButton
                    href="#waitlist"
                    variant={plan.recommended ? "primary" : "secondary"}
                    className="w-full"
                  >
                    {plan.cta}
                  </LinkButton>
                </div>
              </div>
            );
          })}
        </div>

        {/* Feature comparison table */}
        <div className="mt-8">
          <DataTable caption="Feature comparison across Free, Pro, and Team plans">
            <thead className="border-b border-line bg-surface-muted font-mono text-[11px] uppercase tracking-wider text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Capability</th>
                <th scope="col" className="px-4 py-3 font-medium">Free</th>
                <th scope="col" className="px-4 py-3 font-medium">Pro</th>
                <th scope="col" className="px-4 py-3 font-medium">Team</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {MATRIX_ROWS.map((row) => (
                <tr key={row.feature}>
                  <td className="px-4 py-3 text-sm text-ink">{row.feature}</td>
                  <td className="px-4 py-3"><CellValue val={row.free} /></td>
                  <td className="px-4 py-3"><CellValue val={row.pro} /></td>
                  <td className="px-4 py-3"><CellValue val={row.team} /></td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </div>
      </div>
    </section>
  );
}
