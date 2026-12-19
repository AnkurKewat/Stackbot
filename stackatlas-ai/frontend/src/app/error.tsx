"use client";

import { useEffect } from "react";
import Link from "next/link";
import { btnPrimary, btnSecondary } from "@/components/ui";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      console.error("StackBot AI route error:", error);
    }
  }, [error]);

  const digest =
    error && typeof error === "object" && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : null;

  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-4 py-16">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-rose-50 text-lg font-bold text-rose-600 ring-1 ring-inset ring-rose-200">
          !
        </div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-indigo-600">
          StackBot AI
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          An unexpected error interrupted this page. You can try loading it again or head back to
          the main workspace.
        </p>
        {digest && (
          <p className="mt-3 text-xs text-slate-400">
            Reference ID: <code className="font-mono text-slate-500">{digest}</code>
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={() => retry()} className={btnPrimary}>
            Try Again
          </button>
          <Link href="/" className={btnSecondary}>
            Go Home
          </Link>
        </div>
      </div>
    </main>
  );
}
