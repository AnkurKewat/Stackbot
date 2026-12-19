"use client";

import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Moon, Sun } from "lucide-react";
import { LogoTile } from "@/components/ui/LogoTile";
import { FreeTierBadge } from "@/components/ui/Badge";

const PREVIEW_ROWS = [
  { name: "Perplexity", brandKey: "perplexity", role: "Research", limit: "5 Pro / 4h" },
  { name: "Claude", brandKey: "anthropic", role: "Script", limit: "Daily bursts" },
  { name: "Ollama", brandKey: "ollama", role: "Local LLM", limit: "Unlimited" },
];

function subscribeTheme(cb: () => void) {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
}

function getThemeSnapshot(): "light" | "dark" {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function toggleTheme() {
  const nextDark = !document.documentElement.classList.contains("dark");
  document.documentElement.classList.toggle("dark", nextDark);
  try {
    localStorage.setItem("stackbot-theme", nextDark ? "dark" : "light");
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event("storage"));
}

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  twoColumn?: boolean;
}

export function AuthShell({ title, subtitle, children, twoColumn = true }: AuthShellProps) {
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, () => "light");

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-line bg-canvas">
        <div className="mx-auto flex h-16 max-w-content items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 text-ink">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="3" y="4" width="18" height="4" rx="2" className="fill-ink" />
              <rect x="5" y="10" width="14" height="4" rx="2" className="fill-ink opacity-75" />
              <rect x="7" y="16" width="10" height="4" rx="2" className="fill-verified" />
            </svg>
            <span className="text-[15px] font-semibold tracking-tight">StackBot</span>
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-control border border-transparent text-muted transition-colors duration-150 hover:border-line hover:text-ink"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" strokeWidth={1.5} /> : <Moon className="h-4 w-4" strokeWidth={1.5} />}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-content px-4 py-12 sm:px-6 sm:py-16">
        {twoColumn ? (
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="mx-auto w-full max-w-[420px] rounded-card border border-line bg-surface p-6 sm:p-7">
                <h1 className="text-xl font-semibold tracking-tight text-ink">{title}</h1>
                <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
                <div className="mt-6">{children}</div>
              </div>
            </div>

            <aside className="hidden lg:col-span-6 lg:block">
              <div className="max-w-md pt-4">
                <p className="font-mono text-xs uppercase tracking-wider text-muted">Verified workflow stack</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
                  Save verified tool stacks and track free-tier changes.
                </h2>
                <p className="mt-3 text-sm text-muted">
                  Your account syncs saved pipelines across sessions and unlocks free-tier limit alerts when providers
                  change pricing.
                </p>

                <div className="mt-6 rounded-card border border-line bg-surface p-5">
                  <div className="flex items-center justify-between border-b border-line pb-3">
                    <span className="text-sm font-medium text-ink">Zero-Cost Research &amp; Code</span>
                    <span className="font-mono text-xs font-semibold text-verified">$0 / month</span>
                  </div>
                  <ul className="divide-y divide-line">
                    {PREVIEW_ROWS.map((row) => (
                      <li key={row.name} className="flex items-center justify-between gap-3 py-3">
                        <div className="flex items-center gap-3">
                          <LogoTile brandKey={row.brandKey} name={row.name} size="sm" />
                          <div>
                            <div className="text-sm font-medium text-ink">{row.name}</div>
                            <div className="font-mono text-[11px] text-muted">
                              {row.role} · {row.limit}
                            </div>
                          </div>
                        </div>
                        <FreeTierBadge status="verified_free" label="Verified" />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </aside>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-[420px] rounded-card border border-line bg-surface p-6 sm:p-7">
            <h1 className="text-xl font-semibold tracking-tight text-ink">{title}</h1>
            <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>
        )}
      </main>
    </div>
  );
}
