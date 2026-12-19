"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { forgotPasswordSchema } from "@/lib/validation";
import { Button } from "@/components/ui/Button";

type ForgotInput = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordForm() {
  const [doneMessage, setDoneMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: ForgotInput) {
    setErrorMsg(null);
    setDoneMessage(null);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "Too many requests. Please try again later.");
        return;
      }
      setDoneMessage(data.message);
    } catch {
      setErrorMsg("Network error. Please try again.");
    }
  }

  return (
    <div className="space-y-5">
      {doneMessage && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-control border border-verified/30 bg-verified-bg px-3.5 py-2.5 text-xs text-ink"
        >
          {doneMessage}
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-control border border-fresh/30 bg-fresh-bg px-3.5 py-2.5 text-xs text-ink"
        >
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <label htmlFor="forgot-email" className="block text-xs font-medium text-ink">
            Email address
          </label>
          <input
            id="forgot-email"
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

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? "Sending reset link…" : "Send reset link"}
        </Button>
      </form>

      <p className="text-center text-xs text-muted">
        Remembered it?{" "}
        <Link href="/login" className="font-medium text-ink underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </div>
  );
}
