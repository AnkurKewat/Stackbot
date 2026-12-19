"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import type { SavedStack, StackDraft, Tool } from "@/types/stackatlas";
import { getTools, isAbortError } from "@/lib/api";
import { FEEDBACK_URL, MAX_COMPARE } from "@/lib/constants";
import { DiscoveryWorkspace } from "./DiscoveryWorkspace";
import { StackFinder } from "./StackFinder";
import { SavedStacks } from "./SavedStacks";
import { ToolModal } from "./ToolModal";
import { ComparePanel } from "./ComparePanel";
import { CompareBar } from "./CompareBar";
import { SaveStackDialog } from "./SaveStackDialog";
import { AdminSyncModal } from "./AdminSyncModal";
import { BackToTopButton } from "./BackToTopButton";
import { btnPrimary, btnSecondary } from "./ui";

type Overlay = "none" | "detail" | "compare" | "save" | "admin";

export function StackAtlasApp() {
  // Full catalog, used to resolve tool names for stacks and recommendations.
  const [allTools, setAllTools] = useState<Tool[]>([]);
  const toolsById = useMemo(
    () => new Map<number, Tool>(allTools.map((t): [number, Tool] => [t.id, t])),
    [allTools]
  );

  const [compareIds, setCompareIds] = useState<number[]>([]);
  const [overlay, setOverlay] = useState<Overlay>("none");
  const [detailTool, setDetailTool] = useState<Tool | null>(null);
  const [draft, setDraft] = useState<StackDraft>({ name: "", goal: "", toolIds: [] });
  const [savedVersion, setSavedVersion] = useState(0);
  const [catalogVersion, setCatalogVersion] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getTools({}, controller.signal)
      .then(setAllTools)
      .catch((err) => {
        if (!isAbortError(err)) console.warn("Could not load the full tool catalog:", err);
      });
    return () => controller.abort();
  }, [catalogVersion]);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(id);
  }, [notice]);

  const toggleCompare = useCallback((id: number) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length >= MAX_COMPARE ? prev : [...prev, id]
    );
  }, []);

  const openTool = useCallback((tool: Tool) => {
    setDetailTool(tool);
    setOverlay("detail");
  }, []);

  const compareThese = useCallback((ids: number[]) => {
    setCompareIds(ids.slice(0, MAX_COMPARE));
    setOverlay("compare");
  }, []);

  const openSave = useCallback((next: StackDraft) => {
    setDraft(next);
    setOverlay("save");
  }, []);

  const closeOverlay = useCallback(() => setOverlay("none"), []);

  function handleSaved(stack: SavedStack) {
    setSavedVersion((v) => v + 1);
    setOverlay("none");
    setNotice(`Saved stack “${stack.stack_name}”.`);
  }

  const removeFromCompare = (id: number) => setCompareIds((prev) => prev.filter((x) => x !== id));
  const compareFull = compareIds.length >= MAX_COMPARE;

  return (
    <MotionConfig reducedMotion="user">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <a href="#top" className="flex items-center gap-2 font-bold text-slate-900">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 text-white" aria-hidden="true">
              S
            </span>
            StackAtlas AI
          </a>
          <div className="flex items-center gap-6">
            <nav aria-label="Primary" className="hidden gap-6 text-sm font-medium text-slate-600 sm:flex">
              <a href="#discover" className="hover:text-slate-900">
                Discover
              </a>
              <a href="#stack-finder" className="hover:text-slate-900">
                Stack Finder
              </a>
              <a href="#saved" className="hover:text-slate-900">
                Saved Stacks
              </a>
            </nav>
            <button
              type="button"
              onClick={() => setOverlay("admin")}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
            >
              Admin Sync
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-7xl space-y-20 px-4 pb-36 pt-10 sm:px-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            The right AI tools for every task, in one stack.
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-600">
            Browse a curated catalog, compare tools side by side, or describe your goal and let Gemini assemble a
            stack from real options.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#discover" className={btnPrimary}>
              Browse tools
            </a>
            <a href="#stack-finder" className={btnSecondary}>
              Try the Stack Finder
            </a>
          </div>
        </motion.div>

        <DiscoveryWorkspace
          compareIds={compareIds}
          refreshKey={catalogVersion}
          onToggleCompare={toggleCompare}
          onOpenTool={openTool}
        />

        <StackFinder toolsById={toolsById} onOpenTool={openTool} onSaveStack={openSave} onCompare={compareThese} />

        <SavedStacks
          refreshKey={savedVersion}
          toolsById={toolsById}
          onOpenTool={openTool}
          onCompare={compareThese}
          onNotice={setNotice}
        />
      </main>

      <footer className="border-t border-slate-200 bg-white/80">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:px-6">
          <p className="font-medium text-slate-600">
            Built with <span className="font-semibold text-slate-900">StackBot AI</span>
          </p>
          <a
            href={FEEDBACK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-indigo-600 underline-offset-2 transition hover:text-indigo-700 hover:underline"
          >
            Report an Issue / Suggest a Tool
          </a>
        </div>
      </footer>

      <BackToTopButton liftForCompareBar={compareIds.length > 0} />

      <CompareBar
        ids={compareIds}
        toolsById={toolsById}
        onRemove={removeFromCompare}
        onClear={() => setCompareIds([])}
        onOpen={() => setOverlay("compare")}
      />

      <ToolModal
        open={overlay === "detail"}
        tool={detailTool}
        inCompare={detailTool ? compareIds.includes(detailTool.id) : false}
        compareFull={compareFull}
        onToggleCompare={toggleCompare}
        onClose={closeOverlay}
      />

      <ComparePanel
        open={overlay === "compare"}
        ids={compareIds}
        onClose={closeOverlay}
        onRemove={removeFromCompare}
        onClear={() => setCompareIds([])}
        onSave={() => openSave({ name: "My comparison stack", goal: "", toolIds: compareIds })}
      />

      <SaveStackDialog
        open={overlay === "save"}
        draft={draft}
        toolsById={toolsById}
        onClose={closeOverlay}
        onSaved={handleSaved}
      />

      <AdminSyncModal
        open={overlay === "admin"}
        onClose={closeOverlay}
        onCatalogChanged={() => setCatalogVersion((v) => v + 1)}
        onNotice={setNotice}
      />

      <div aria-live="polite" className="sr-only">
        {notice}
      </div>
      <div className="pointer-events-none fixed inset-x-0 top-16 z-[60] flex justify-center px-4">
        <AnimatePresence>
          {notice && (
            <motion.div
              key={notice}
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="pointer-events-auto rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg"
            >
              {notice}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
