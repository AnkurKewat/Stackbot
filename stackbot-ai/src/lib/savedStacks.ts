export interface SavedStackStep {
  step: number;
  role: string;
  tool: string;
  note: string;
}

export interface SavedStackEntry {
  id: number;
  title: string;
  prompt?: string;
  setupTime?: string;
  tools: string[];
  steps?: SavedStackStep[];
  totalCost: number;
}

const STORAGE_KEY = "stackbot-saved-stacks";

export function buildSavedStackKey(title: string, tools: string[]): string {
  const normTitle = title.trim().toLowerCase();
  const normTools = tools.map((t) => t.trim().toLowerCase());
  return `${normTitle}::${JSON.stringify(normTools)}`;
}

export function deduplicateSavedStacks(entries: SavedStackEntry[]): SavedStackEntry[] {
  const seen = new Set<string>();
  const unique: SavedStackEntry[] = [];
  for (const item of entries) {
    if (!item || typeof item.title !== "string" || !Array.isArray(item.tools)) continue;
    const key = buildSavedStackKey(item.title, item.tools);
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
  }
  return unique;
}

export function readSavedStacks(): SavedStackEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const cleaned = deduplicateSavedStacks(parsed);
    if (cleaned.length !== parsed.length) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
    }
    return cleaned;
  } catch {
    return [];
  }
}

export function saveStackEntry(
  entry: Omit<SavedStackEntry, "id">
): { saved: boolean; alreadyExists: boolean; stacks: SavedStackEntry[] } {
  const existing = readSavedStacks();
  const key = buildSavedStackKey(entry.title, entry.tools);
  const alreadyExists = existing.some(
    (item) => buildSavedStackKey(item.title, item.tools) === key
  );

  if (alreadyExists) {
    return { saved: false, alreadyExists: true, stacks: existing };
  }

  const next: SavedStackEntry[] = [
    { ...entry, id: Date.now() },
    ...existing,
  ].slice(0, 20);

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }
  return { saved: true, alreadyExists: false, stacks: next };
}

export function deleteSavedStackEntry(id: number): SavedStackEntry[] {
  const existing = readSavedStacks();
  const next = existing.filter((item) => item.id !== id);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }
  return next;
}
