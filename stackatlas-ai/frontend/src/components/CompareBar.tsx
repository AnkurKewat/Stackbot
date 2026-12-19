"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { Tool } from "@/types/stackatlas";
import { MAX_COMPARE } from "@/lib/constants";
import { btnPrimary } from "./ui";

interface Props {
  ids: number[];
  toolsById: Map<number, Tool>;
  onRemove: (id: number) => void;
  onClear: () => void;
  onOpen: () => void;
}

export function CompareBar({ ids, toolsById, onRemove, onClear, onOpen }: Props) {
  return (
    <AnimatePresence>
      {ids.length > 0 && (
        <motion.div
          key="compare-bar"
          role="region"
          aria-label="Comparison tray"
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed inset-x-0 bottom-0 z-40 p-3 sm:p-4"
        >
          <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-xl backdrop-blur">
            <p className="text-sm font-semibold text-slate-800">
              Compare ({ids.length}/{MAX_COMPARE})
            </p>
            <ul className="flex flex-1 flex-wrap gap-2">
              {ids.map((id) => {
                const name = toolsById.get(id)?.name ?? `Tool #${id}`;
                return (
                  <li
                    key={id}
                    className="inline-flex items-center gap-1 rounded-full bg-indigo-50 py-1 pl-3 pr-1 text-xs font-medium text-indigo-800"
                  >
                    {name}
                    <button
                      type="button"
                      onClick={() => onRemove(id)}
                      aria-label={`Remove ${name} from comparison`}
                      className="rounded-full px-1.5 py-0.5 hover:bg-indigo-100"
                    >
                      ✕
                    </button>
                  </li>
                );
              })}
            </ul>
            <button type="button" onClick={onClear} className="text-sm font-medium text-slate-500 hover:text-slate-800">
              Clear
            </button>
            <button type="button" onClick={onOpen} disabled={ids.length < 2} className={btnPrimary}>
              {ids.length < 2 ? "Pick one more" : "Compare tools"}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
