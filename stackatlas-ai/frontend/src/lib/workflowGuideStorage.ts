import { useSyncExternalStore } from "react";
import type { WorkflowStep } from "@/types/stackatlas";

const STORAGE_KEY = "stackatlas.saved_workflow_guides.v1";
const EMPTY_GUIDES: Record<number, WorkflowStep[]> = {};

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedParsed: Record<number, WorkflowStep[]> = EMPTY_GUIDES;

function isValidStep(item: unknown): item is WorkflowStep {
  if (!item || typeof item !== "object") return false;
  const s = item as Partial<WorkflowStep>;
  return (
    typeof s.step === "number" &&
    typeof s.title === "string" &&
    typeof s.tool === "string" &&
    typeof s.instruction === "string"
  );
}

export function getSavedWorkflowGuides(): Record<number, WorkflowStep[]> {
  if (typeof window === "undefined") return EMPTY_GUIDES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;

    if (!raw) {
      cachedParsed = EMPTY_GUIDES;
      return cachedParsed;
    }

    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") {
      cachedParsed = EMPTY_GUIDES;
      return cachedParsed;
    }

    const result: Record<number, WorkflowStep[]> = {};
    for (const [key, value] of Object.entries(parsed)) {
      const id = Number(key);
      if (!Number.isInteger(id) || id <= 0 || !Array.isArray(value)) continue;
      const steps = value.filter(isValidStep);
      if (steps.length > 0) result[id] = steps;
    }
    cachedParsed = result;
    return cachedParsed;
  } catch {
    return EMPTY_GUIDES;
  }
}

function notifyListeners() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (typeof window === "undefined") return () => listeners.delete(listener);

  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useSavedWorkflowGuides(): Record<number, WorkflowStep[]> {
  return useSyncExternalStore(subscribe, getSavedWorkflowGuides, () => EMPTY_GUIDES);
}

export function saveWorkflowGuideForStack(stackId: number, steps?: WorkflowStep[]) {
  if (typeof window === "undefined" || !steps || steps.length === 0) return;
  try {
    const current = { ...getSavedWorkflowGuides(), [stackId]: steps };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    notifyListeners();
  } catch {
    // ignore storage quota / private mode failures
  }
}

export function removeWorkflowGuideForStack(stackId: number) {
  if (typeof window === "undefined") return;
  try {
    const current = getSavedWorkflowGuides();
    if (!(stackId in current)) return;
    const next = { ...current };
    delete next[stackId];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    notifyListeners();
  } catch {
    // ignore storage failures
  }
}
