"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { WorkflowStep } from "@/types/stackatlas";
import { Chip } from "./ui";

interface Props {
  steps?: WorkflowStep[];
  compact?: boolean;
  defaultOpen?: boolean;
}

export function WorkflowGuide({ steps, compact = false, defaultOpen = true }: Props) {
  const [open, setOpen] = useState(defaultOpen);

  if (!steps || steps.length === 0) return null;

  return (
    <div
      className={`rounded-xl border border-slate-200 bg-slate-50/80 ${
        compact ? "mt-4 p-3" : "mt-5 p-4"
      }`}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 text-left"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
            How to Complete This Task
          </span>
          <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200">
            {steps.length} {steps.length === 1 ? "step" : "steps"}
          </span>
        </div>
        <span className="text-xs font-medium text-slate-500">
          {open ? "Hide" : "Show"}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.ol
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className={`overflow-hidden ${compact ? "mt-2.5 space-y-2" : "mt-3 space-y-2.5"}`}
          >
            {steps.map((item, idx) => (
              <li
                key={`${item.step}-${item.title}-${idx}`}
                className={`rounded-lg border border-slate-200/80 bg-white ${
                  compact ? "p-2.5" : "p-3"
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-indigo-100 text-[11px] font-bold text-indigo-700"
                  >
                    {item.step || idx + 1}
                  </span>
                  <span className={`font-semibold text-slate-900 ${compact ? "text-xs" : "text-sm"}`}>
                    {item.title}
                  </span>
                  <Chip>{item.tool}</Chip>
                </div>
                <p className={`mt-1.5 leading-relaxed text-slate-600 ${compact ? "text-xs" : "text-sm"}`}>
                  {item.instruction}
                </p>
              </li>
            ))}
          </motion.ol>
        )}
      </AnimatePresence>
    </div>
  );
}
