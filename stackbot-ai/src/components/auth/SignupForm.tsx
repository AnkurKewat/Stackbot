"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signupSchema } from "@/lib/validation";
import type { z } from "zod";
import { Button } from "@/components/ui/Button";
import { GoogleButton } from "./GoogleButton";
import { PasswordInput } from "./PasswordInput";
import { PasswordStrengthMeter } from "./PasswordStrengthMeter";

type SignupInput = z.infer<typeof signupSchema>;

export function SignupForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", email: "", password: "", terms: false },
  });

  const passwordVal = watch("password") ?? "";

  async function onSubmit(values: SignupInput) {
    setServerError(null);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setServerError(data.error || "Could not create account. Please try again.");
        return;
      }
      router.push(`/verify-email?sent=1&email=${encodeURIComponent(values.email)}`);
    } catch {
      setServerError("Network error while signing up. Please try again.");
    }
  }

  return (
    <div className="space-y-5">
      <GoogleButton
        callbackUrl="/account"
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
            className="rounded-control border border-fresh/30 bg-fresh-bg px-3.5 py-2.5 text-xs text-ink"
          >
            {serverError}
          </div>
        )}

        <div>
          <label htmlFor="signup-name" className="block text-xs font-medium text-ink">
            Full name
          </label>
          <input
            id="signup-name"
            type="text"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
            placeholder="Alex Rivera"
            className={`mt-1.5 min-h-[44px] w-full rounded-control border bg-canvas px-3 text-sm text-ink placeholder:text-muted focus:border-line-strong focus:outline-none ${
              errors.name ? "border-fresh" : "border-line"
            }`}
          />
          {errors.name && <p className="mt-1 text-xs text-fresh">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="signup-email" className="block text-xs font-medium text-ink">
            Email address
          </label>
          <input
            id="signup-email"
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
          <label htmlFor="signup-password" className="block text-xs font-medium text-ink">
            Password
          </label>
          <div className="mt-1.5">
            <PasswordInput
              id="signup-password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              hasError={Boolean(errors.password)}
              placeholder="At least 10 characters"
              {...register("password")}
            />
          </div>
          <PasswordStrengthMeter password={passwordVal} />
          {errors.password && <p className="mt-1 text-xs text-fresh">{errors.password.message}</p>}
        </div>

        <div>
          <label className="flex min-h-[44px] cursor-pointer items-start gap-2.5 text-xs text-muted">
            <input
              type="checkbox"
              {...register("terms")}
              className="mt-0.5 h-4 w-4 rounded border-line accent-ink"
            />
            <span>
              I agree to the StackBot{" "}
              <Link href="/#faq" className="text-ink underline underline-offset-2">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/#faq" className="text-ink underline underline-offset-2">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {errors.terms && <p className="mt-1 text-xs text-fresh">{errors.terms.message}</p>}
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? "Creating account…" : "Create account"}
        </Button>
      </form>

      <p className="text-center text-xs text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-ink underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </div>
  );
}
