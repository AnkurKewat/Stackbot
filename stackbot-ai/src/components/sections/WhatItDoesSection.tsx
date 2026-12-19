"use client";

import { m } from "framer-motion";
import { REVEAL_VIEWPORT, sectionReveal } from "@/lib/motion";

const EDITORIAL_STEPS = [
  {
    num: "01",
    title: "Discover",
    copy: "Automated monitors index newly launched AI tools and model updates minutes after public release.",
    meta: "Sources checked: 140 changelogs, 60 pricing pages, 18 GitHub feeds",
  },
  {
    num: "02",
    title: "Verify",
    copy: "Every free plan is audited for credit expiration, watermarks, card requirements, and reset intervals.",
    meta: "Cadence: re-verified every 24h · trial traps flagged automatically",
  },
  {
    num: "03",
    title: "Match",
    copy: "Your prompt is decomposed into discrete task stages and matched strictly to verified catalog entries.",
    meta: "Constraint: zero invented tools · closed-set database selection",
  },
  {
    num: "04",
    title: "Stack",
    copy: "Compatible tools connect into a linear workflow with drop-in free alternatives and setup estimates.",
    meta: "Output: exportable Markdown, shareable URL, or saved workspace stack",
  },
];

export function WhatItDoesSection() {
  return (
    <section className="border-b border-line py-24 sm:py-32">
      <div className="mx-auto max-w-content px-4 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Sticky left title */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <p className="font-mono text-xs uppercase tracking-wider text-muted">How it works</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Built like a changelog, verified like a ledger.
              </h2>
              <p className="mt-4 max-w-md text-base text-muted">
                Directories tell you everything is free. StackBot records the exact constraints before you sign up.
              </p>
            </div>
          </div>

          {/* Right numbered editorial list */}
          <div className="divide-y divide-line border-t border-line lg:col-span-7 lg:border-t-0">
            {EDITORIAL_STEPS.map((step) => (
              <m.div
                key={step.num}
                variants={sectionReveal}
                initial="hidden"
                whileInView="visible"
                viewport={REVEAL_VIEWPORT}
                className="py-8 first:pt-0 last:pb-0"
              >
                <div className="flex items-baseline gap-5">
                  <span className="font-mono text-sm font-medium tabular-nums text-muted">{step.num}</span>
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight text-ink">{step.title}</h3>
                    <p className="mt-2 text-base text-muted">{step.copy}</p>
                    <p className="mt-3 font-mono text-xs text-muted">{step.meta}</p>
                  </div>
                </div>
              </m.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
