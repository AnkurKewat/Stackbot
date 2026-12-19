"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";

interface ToastBannerProps {
  message: string | null;
  tone?: "success" | "error";
  onDismiss?: () => void;
}

export function ToastBanner({ message, tone = "success", onDismiss }: ToastBannerProps) {
  const [visible, setVisible] = useState(Boolean(message));

  useEffect(() => {
    setVisible(Boolean(message));
    if (!message) return;
    const t = window.setTimeout(() => {
      setVisible(false);
      onDismiss?.();
    }, 4500);
    return () => window.clearTimeout(t);
  }, [message, onDismiss]);

  if (!visible || !message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-control border border-line bg-surface px-4 py-3 text-sm text-ink shadow-[0_12px_32px_rgba(17,17,19,0.14)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.65)]"
    >
      {tone === "success" ? (
        <Check className="h-4 w-4 shrink-0 text-verified" strokeWidth={1.5} aria-hidden="true" />
      ) : (
        <X className="h-4 w-4 shrink-0 text-fresh" strokeWidth={1.5} aria-hidden="true" />
      )}
      <span>{message}</span>
      <button
        type="button"
        onClick={() => {
          setVisible(false);
          onDismiss?.();
        }}
        aria-label="Dismiss notification"
        className="ml-1 inline-flex h-7 w-7 items-center justify-center rounded-control text-muted hover:text-ink"
      >
        <X className="h-3.5 w-3.5" strokeWidth={1.5} />
      </button>
    </div>
  );
}
