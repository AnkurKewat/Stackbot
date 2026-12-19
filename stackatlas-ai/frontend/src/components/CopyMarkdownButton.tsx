"use client";

import { useEffect, useRef, useState } from "react";
import { copyTextToClipboard } from "@/lib/markdownExport";

interface Props {
  getMarkdown: () => string;
  label?: string;
  compact?: boolean;
  onCopied?: () => void;
  onError?: (message: string) => void;
}

export function CopyMarkdownButton({
  getMarkdown,
  label = "Copy Guide as Markdown",
  compact = false,
  onCopied,
  onError,
}: Props) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    const ok = await copyTextToClipboard(getMarkdown());
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);

    if (ok) {
      setStatus("copied");
      onCopied?.();
    } else {
      setStatus("failed");
      onError?.("Could not copy to clipboard. Please copy manually.");
    }

    timerRef.current = window.setTimeout(() => {
      setStatus("idle");
      timerRef.current = null;
    }, 2000);
  }

  const sizeCls = compact ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm";

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={label}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border font-medium shadow-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${sizeCls} ${
        status === "copied"
          ? "border-emerald-300 bg-emerald-50 text-emerald-800"
          : status === "failed"
          ? "border-rose-300 bg-rose-50 text-rose-800"
          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
      }`}
    >
      {status === "copied" ? (
        <>
          <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path
              fillRule="evenodd"
              d="M16.704 5.29a1 1 0 010 1.42l-7.25 7.25a1 1 0 01-1.415 0l-3.25-3.25a1 1 0 111.414-1.42l2.543 2.543 6.543-6.543a1 1 0 011.415 0z"
              clipRule="evenodd"
            />
          </svg>
          <span aria-live="polite">Copied!</span>
        </>
      ) : status === "failed" ? (
        <span aria-live="polite">Copy failed</span>
      ) : (
        <>
          <svg
            className="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
          </svg>
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
