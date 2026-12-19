"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Mail } from "lucide-react";
import { Button, LinkButton } from "@/components/ui/Button";

type VerifyState = "idle" | "verifying" | "verified" | "error";

export function VerifyEmailClient() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const sent = searchParams.get("sent") === "1";
  const initialEmail = searchParams.get("email") ?? "";

  const [state, setState] = useState<VerifyState>(token ? "verifying" : "idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resendEmail, setResendEmail] = useState(initialEmail);
  const [resending, setResending] = useState(false);
  const [resendStatus, setResendStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    setState("verifying");
    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.ok && data.ok) {
          setState("verified");
        } else {
          setState("error");
          setErrorMsg(data.error || "Verification link is invalid or expired.");
        }
      })
      .catch(() => {
        if (cancelled) return;
        setState("error");
        setErrorMsg("Unable to verify email right now. Please try again.");
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function handleResend(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!resendEmail.trim() || resending) return;
    setResending(true);
    setResendStatus(null);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resendEmail.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      setResendStatus(data.message || data.error || "Check your inbox.");
    } catch {
      setResendStatus("Could not send verification email. Please try again.");
    } finally {
      setResending(false);
    }
  }

  if (state === "verifying") {
    return (
      <div className="space-y-3" aria-busy="true">
        <div className="h-4 w-3/4 animate-pulse rounded bg-surface-muted" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-surface-muted" />
        <p className="font-mono text-xs text-muted">Verifying your token…</p>
      </div>
    );
  }

  if (state === "verified") {
    return (
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-control border border-verified/30 bg-verified-bg p-3.5 text-sm text-ink">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-verified" strokeWidth={1.5} />
          <div>
            <p className="font-medium">Email verified</p>
            <p className="mt-0.5 text-xs text-muted">
              Your account is active and we sent a short welcome guide to your inbox.
            </p>
          </div>
        </div>
        <LinkButton href="/login" className="w-full">
          Continue to sign in
        </LinkButton>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {sent && !token && (
        <div className="flex items-start gap-3 rounded-control border border-line bg-surface-muted p-3.5 text-xs text-ink">
          <Mail className="mt-0.5 h-4 w-4 shrink-0 text-verified" strokeWidth={1.5} />
          <div>
            <p className="font-medium">Verification link sent</p>
            <p className="mt-1 text-muted">
              Check your inbox (or the server console in local dev) and open the link within 24 hours.
            </p>
          </div>
        </div>
      )}

      {state === "error" && (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-control border border-fresh/30 bg-fresh-bg px-3.5 py-2.5 text-xs text-ink"
        >
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleResend} className="space-y-3">
        <div>
          <label htmlFor="resend-email" className="block text-xs font-medium text-ink">
            Resend verification email
          </label>
          <input
            id="resend-email"
            type="email"
            required
            autoComplete="email"
            value={resendEmail}
            onChange={(e) => setResendEmail(e.target.value)}
            placeholder="you@company.com"
            className="mt-1.5 min-h-[44px] w-full rounded-control border border-line bg-canvas px-3 text-sm text-ink placeholder:text-muted focus:border-line-strong focus:outline-none"
          />
        </div>
        <Button type="submit" variant="secondary" disabled={resending} className="w-full">
          {resending ? "Sending…" : "Send new verification link"}
        </Button>
      </form>

      {resendStatus && (
        <p role="status" aria-live="polite" className="text-xs text-verified">
          {resendStatus}
        </p>
      )}

      <p className="text-center text-xs text-muted">
        <Link href="/login" className="font-medium text-ink underline underline-offset-4">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
