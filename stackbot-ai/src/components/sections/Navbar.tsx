"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ChevronDown, Menu, Moon, Sun, X } from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { LinkButton } from "@/components/ui/Button";

export interface NavbarUser {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
}

const NAV_LINKS = [
  { label: "Discover", href: "/#discover" },
  { label: "Stack Builder", href: "/#stack-builder" },
  { label: "New Launches", href: "/#launches" },
  { label: "Free Tiers", href: "/#verification" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Docs", href: "/#faq" },
];

const themeListeners = new Set<() => void>();

function subscribeTheme(listener: () => void) {
  themeListeners.add(listener);
  return () => themeListeners.delete(listener);
}

function getThemeSnapshot(): "light" | "dark" {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function toggleThemeValue() {
  const nextDark = !document.documentElement.classList.contains("dark");
  document.documentElement.classList.toggle("dark", nextDark);
  try {
    localStorage.setItem("stackbot-theme", nextDark ? "dark" : "light");
  } catch {
    /* ignore */
  }
  themeListeners.forEach((fn) => fn());
}

function getInitials(name: string | null, email: string): string {
  const src = (name || email).trim();
  const parts = src.split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return src.slice(0, 2).toUpperCase();
}

export function Navbar({ user }: { user?: NavbarUser | null }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, () => "light");

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-line bg-canvas">
      <div className="mx-auto flex h-full max-w-content items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 text-ink">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3" y="4" width="18" height="4" rx="2" className="fill-ink" />
            <rect x="5" y="10" width="14" height="4" rx="2" className="fill-ink opacity-75" />
            <rect x="7" y="16" width="10" height="4" rx="2" className="fill-verified" />
          </svg>
          <span className="text-[15px] font-semibold tracking-tight">StackBot</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-6 text-sm text-muted lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors duration-150 hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleThemeValue}
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-control border border-transparent text-muted transition-colors duration-150 hover:border-line hover:text-ink"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>

          {user ? (
            <div ref={menuRef} className="relative hidden md:block">
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                onClick={() => setMenuOpen((v) => !v)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-control border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:border-line-strong"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-ink font-mono text-[11px] font-semibold text-canvas">
                  {getInitials(user.name, user.email)}
                </span>
                <span className="max-w-[120px] truncate">{user.name || user.email}</span>
                <ChevronDown className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-48 rounded-card border border-line bg-surface p-1.5 shadow-[0_12px_32px_rgba(17,17,19,0.12)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.65)]"
                >
                  <Link
                    href="/account"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-[38px] items-center rounded-control px-3 text-xs font-medium text-ink hover:bg-surface-muted"
                  >
                    Account
                  </Link>
                  <Link
                    href="/stacks/saved"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-[38px] items-center rounded-control px-3 text-xs font-medium text-ink hover:bg-surface-muted"
                  >
                    My stacks
                  </Link>
                  <div className="my-1 border-t border-line" />
                  <form action={signOutAction}>
                    <button
                      type="submit"
                      role="menuitem"
                      className="flex min-h-[38px] w-full items-center rounded-control px-3 text-left text-xs font-medium text-muted hover:bg-surface-muted hover:text-ink"
                    >
                      Sign out
                    </button>
                  </form>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden px-3 py-2 text-sm font-medium text-muted transition-colors duration-150 hover:text-ink md:inline-block"
              >
                Sign in
              </Link>
              <LinkButton href="/signup" className="hidden !min-h-[38px] !px-3.5 !py-1.5 text-xs md:inline-flex">
                Get started
              </LinkButton>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-control border border-line bg-surface text-ink lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" strokeWidth={1.5} /> : <Menu className="h-4 w-4" strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div id="mobile-nav-menu" className="border-b border-line bg-canvas px-4 py-4 lg:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-control px-3 text-sm font-medium text-ink hover:bg-surface-muted"
              >
                {link.label}
              </Link>
            ))}

            {user ? (
              <div className="mt-3 space-y-1 border-t border-line pt-3">
                <Link
                  href="/account"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center rounded-control px-3 text-sm font-medium text-ink hover:bg-surface-muted"
                >
                  Account ({user.name || user.email})
                </Link>
                <Link
                  href="/stacks/saved"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center rounded-control px-3 text-sm font-medium text-ink hover:bg-surface-muted"
                >
                  My stacks
                </Link>
                <form action={signOutAction}>
                  <button
                    type="submit"
                    className="flex min-h-[44px] w-full items-center rounded-control px-3 text-left text-sm font-medium text-muted hover:bg-surface-muted hover:text-ink"
                  >
                    Sign out
                  </button>
                </form>
              </div>
            ) : (
              <div className="mt-3 flex items-center gap-3 border-t border-line pt-3">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] flex-1 items-center justify-center rounded-control border border-line text-sm font-medium text-ink"
                >
                  Sign in
                </Link>
                <LinkButton
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-sm"
                >
                  Get started
                </LinkButton>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
