"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import type { SyncToolsResponse, Tool } from "@/types/stackatlas";
import {
  errorMessage,
  getAdminTools,
  isAbortError,
  syncAdminTools,
  updateAdminToolStatus,
} from "@/lib/api";
import { useFetch } from "@/hooks/useFetch";
import { safeExternalUrl } from "@/lib/markdownExport";
import { Modal } from "./Modal";
import { btnPrimary, btnSecondary, Chip, ErrorBanner, inputCls, PricingBadge, Spinner } from "./ui";

const ADMIN_KEY_STORAGE = "stackatlas_admin_key";
const keyListeners = new Set<() => void>();

function subscribeAdminKey(listener: () => void) {
  keyListeners.add(listener);
  return () => keyListeners.delete(listener);
}

function getStoredAdminKey() {
  return window.sessionStorage.getItem(ADMIN_KEY_STORAGE) ?? "";
}

function writeStoredAdminKey(value: string) {
  if (value) window.sessionStorage.setItem(ADMIN_KEY_STORAGE, value);
  else window.sessionStorage.removeItem(ADMIN_KEY_STORAGE);
  keyListeners.forEach((listener) => listener());
}

interface Props {
  open: boolean;
  onClose: () => void;
  onCatalogChanged: () => void;
  onNotice: (message: string) => void;
}

export function AdminSyncModal({ open, onClose, onCatalogChanged, onNotice }: Props) {
  const storedKey = useSyncExternalStore(subscribeAdminKey, getStoredAdminKey, () => "");
  const [draftKey, setDraftKey] = useState<string | null>(null);
  const adminKey = draftKey ?? storedKey;

  const [syncing, setSyncing] = useState(false);
  const [publishingId, setPublishingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [syncResult, setSyncResult] = useState<SyncToolsResponse | null>(null);
  const [publishedIds, setPublishedIds] = useState<Set<number>>(new Set());

  const activeKey = storedKey.trim();
  const {
    data: pendingData,
    loading: loadingPending,
    error: pendingError,
    reload: reloadPending,
  } = useFetch(
    `admin-pending:${activeKey}`,
    (signal) => getAdminTools(activeKey, "pending_review", signal),
    open && activeKey.length > 0
  );

  const pendingTools = (pendingData ?? []).filter((t) => !publishedIds.has(t.id));

  function handleKeyChange(next: string) {
    setDraftKey(next);
    if (!next.trim()) {
      writeStoredAdminKey("");
    }
  }

  function clearStoredKey() {
    writeStoredAdminKey("");
    setDraftKey("");
    setSyncResult(null);
    setActionError(null);
    setPublishedIds(new Set());
  }

  function handleLoadPending() {
    const trimmed = adminKey.trim();
    if (!trimmed) return;
    setActionError(null);
    writeStoredAdminKey(trimmed);
    setDraftKey(null);
    setPublishedIds(new Set());
    reloadPending();
  }

  async function handleSync(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = adminKey.trim();
    if (!trimmed || syncing) return;
    setSyncing(true);
    setActionError(null);
    setSyncResult(null);
    try {
      writeStoredAdminKey(trimmed);
      setDraftKey(null);
      const res = await syncAdminTools(trimmed);
      setSyncResult(res);
      if (res.added_count > 0 && res.status_assigned === "published") {
        onCatalogChanged();
        onNotice(`Synced and published ${res.added_count} new AI tool${res.added_count === 1 ? "" : "s"}.`);
      } else if (res.added_count > 0) {
        onNotice(`Synced ${res.added_count} new tool${res.added_count === 1 ? "" : "s"} for review.`);
      } else {
        onNotice("Sync complete: no new tools added (all candidates already exist).");
      }
      setPublishedIds(new Set());
      reloadPending();
    } catch (err) {
      if (!isAbortError(err)) setActionError(errorMessage(err));
    } finally {
      setSyncing(false);
    }
  }

  async function handlePublish(tool: Tool) {
    const trimmed = adminKey.trim();
    if (!trimmed || publishingId !== null) return;
    setPublishingId(tool.id);
    setActionError(null);
    try {
      await updateAdminToolStatus(trimmed, tool.id, "published");
      setPublishedIds((prev) => new Set(prev).add(tool.id));
      onCatalogChanged();
      onNotice(`Published “${tool.name}” to the catalog.`);
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setPublishingId(null);
    }
  }

  const keyReady = adminKey.trim().length > 0;
  const error = actionError ?? pendingError;

  return (
    <Modal open={open} onClose={onClose} labelledBy="admin-sync-title">
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Admin</p>
            <h2 id="admin-sync-title" className="mt-1 text-xl font-bold text-slate-900">
              AI Tool Sync &amp; Review
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Discover new AI tools with Gemini and publish any items waiting in review.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin sync dialog"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSync} className="mt-5 space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="admin-key-input" className="block text-sm font-medium text-slate-800">
                Admin key (<code className="text-xs text-slate-600">x-admin-key</code>)
              </label>
              {keyReady && (
                <button
                  type="button"
                  onClick={clearStoredKey}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800"
                >
                  Clear key
                </button>
              )}
            </div>
            <input
              id="admin-key-input"
              type="password"
              data-autofocus
              autoComplete="off"
              value={adminKey}
              onChange={(e) => handleKeyChange(e.target.value)}
              placeholder="Enter ADMIN_API_KEY (stored in sessionStorage only)"
              className={`${inputCls} mt-1.5`}
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={!keyReady || syncing} className={btnPrimary}>
              {syncing ? "Syncing new AI tools…" : "Sync New AI Tools Now"}
            </button>
            <button
              type="button"
              disabled={!keyReady || loadingPending || syncing}
              onClick={handleLoadPending}
              className={btnSecondary}
            >
              {loadingPending ? "Loading…" : "Refresh pending queue"}
            </button>
          </div>
        </form>

        <div className="mt-5 space-y-4" aria-live="polite">
          {(syncing || loadingPending) && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <Spinner label={syncing ? "Discovering and validating new AI tools" : "Loading pending tools"} />
            </div>
          )}

          {error && <ErrorBanner message={error} />}

          {syncResult && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-slate-800">
              <p className="font-semibold text-emerald-900">
                Discovered {syncResult.discovered_count} · Added {syncResult.added_count} ({syncResult.status_assigned})
                · Skipped {syncResult.skipped_count}
              </p>
              {syncResult.warning && <p className="mt-1 text-xs text-amber-800">{syncResult.warning}</p>}
              {syncResult.added.length > 0 && (
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {syncResult.added.map((item) => (
                    <li key={item.id}>
                      <Chip>
                        {item.name} ({item.status})
                      </Chip>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Pending review ({pendingTools.length})</h3>
            {activeKey.length === 0 ? (
              <p className="mt-2 rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">
                Enter your admin key and click “Refresh pending queue” or run a sync to review pending tools.
              </p>
            ) : pendingTools.length === 0 && !loadingPending ? (
              <p className="mt-2 rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">
                No tools waiting for review.
              </p>
            ) : (
              <ul className="mt-2 space-y-2.5">
                {pendingTools.map((tool) => (
                  <li
                    key={tool.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900">{tool.name}</span>
                        <PricingBadge tier={tool.pricing_tier} />
                        {tool.source && <Chip>{tool.source}</Chip>}
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{tool.tagline}</p>
                      {safeExternalUrl(tool.website_url) ? (
                        <a
                          href={safeExternalUrl(tool.website_url)!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-block text-xs font-medium text-indigo-600 hover:underline"
                        >
                          {tool.website_url}
                        </a>
                      ) : (
                        <span className="mt-1 inline-block text-xs text-slate-500">{tool.website_url}</span>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={publishingId === tool.id}
                      onClick={() => void handlePublish(tool)}
                      className={btnPrimary}
                    >
                      {publishingId === tool.id ? "Publishing…" : "Publish"}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
