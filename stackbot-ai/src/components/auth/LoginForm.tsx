"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { loginSchema } from "@/lib/validation";
import { sanitizeCallbackUrl } from "@/lib/security";
import { Button } from "@/components/ui/Button";
import { GoogleButton } from "./GoogleButton";
import { PasswordInput } from "./PasswordInput";

type LoginInput = z.infer<typeof loginSchema>;

export function LoginForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawCallback = searchParams.get("callbackUrl");
  const safeCallback = sanitizeCallbackUrl(
    rawCallback,
    typeof window !== "undefined" ? window.location.origin : "http://localhost:3000",
    "/account"
  );
  const resetSuccess = searchParams.get("reset") === "1";

  const [serverError, setServerError] = useState<string | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberMe: true },
  });

  async function onSubmit(values: LoginInput) {
    setServerError(null);
    setUnverifiedEmail(null);
    setResendMessage(null);

    try {
      const res = await signIn("credentials", {
        email: values.email,
        password: values.password,
        rememberMe: String(values.rememberMe ?? true),
        redirect: false,
      });

      if (!res || res.error) {
        const code = (res as { code?: string } | undefined)?.code;
        if (code === "email_unverified") {
          setUnverifiedEmail(values.email);
          setServerError("Please verify your email address before signing in.");
          return;
        }
        if (code === "rate_limited") {
          setServerError("Too many failed login attempts. Please wait 15 minutes before trying again.");
          return;
        }
        setServerError("Invalid email or password.");
        return;
      }

      router.push(safeCallback);
      router.refresh();
    } catch {
      setServerError("Unable to sign in right now. Please try again.");
    }
  }

  async function handleResend() {
    if (!unverifiedEmail || resending) return;
    setResending(true);
    setResendMessage(null);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: unverifiedEmail }),
      });
      const data = await res.json().catch(() => ({}));
      setResendMessage(data.message || data.error || "Verification email sent.");
    } catch {
      setResendMessage("Could not resend verification email. Please try again.");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="space-y-5">
      {resetSuccess && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-control border border-verified/30 bg-verified-bg px-3.5 py-2.5 text-xs text-verified"
        >
          Your password was updated. Sign in with your new password.
        </div>
      )}

      <GoogleButton
        callbackUrl={safeCallback}
        googleEnabled={googleEnabled}
        onUnavailable={(msg) => setServerError(msg)}
      />

      <div className="relative flex items-center">
        <span className="w-full border-t border-line" />
        <span className="bg-surface px-3 font-mono text-[11px] uppercase text-muted">or</span>
        <span className="w-full border-t border-line" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {serverError && (
          <div
            role="alert"
            aria-live="polite"
            className="space-y-2 rounded-control border border-fresh/30 bg-fresh-bg px-3.5 py-2.5 text-xs text-ink"
          >
            <p>{serverError}</p>
            {unverifiedEmail && (
              <button
                type="button"
                disabled={resending}
                onClick={() => void handleResend()}
                className="font-semibold text-ink underline underline-offset-2 disabled:opacity-50"
              >
                {resending ? "Sending…" : "Resend verification email"}
              </button>
            )}
            {resendMessage && <p className="text-verified">{resendMessage}</p>}
          </div>
        )}

        <div>
          <label htmlFor="login-email" className="block text-xs font-medium text-ink">
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
            placeholder="you@company.com"
            className={`mt-1.5 min-h-[44px] w-full rounded-control border bg-canvas px-3 text-sm text-ink placeholder:text-muted focus:border-line-strong focus:outline-none ${
              errors.email ? "border-fresh" : "border-line"
            }`}
          />
          {errors.email && <p className="mt-1 text-xs text-fresh">{errors.email.message}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="block text-xs font-medium text-ink">
              Password
            </label>
            <Link href="/forgot-password" className="text-xs text-muted hover:text-ink">
              Forgot password?
            </Link>
          </div>
          <div className="mt-1.5">
            <PasswordInput
              id="login-password"
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              hasError={Boolean(errors.password)}
              placeholder="Enter your password"
              {...register("password")}
            />
          </div>
          {errors.password && <p className="mt-1 text-xs text-fresh">{errors.password.message}</p>}
        </div>

        <label className="flex min-h-[40px] cursor-pointer items-center gap-2 text-xs text-muted">
          <input
            type="checkbox"
            {...register("rememberMe")}
            className="h-4 w-4 rounded border-line accent-ink"
          />
          <span>Remember me for 30 days</span>
        </label>

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <p className="text-center text-xs text-muted">
        New to StackBot?{" "}
        <Link href="/signup" className="font-medium text-ink underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </div>
  );
}
