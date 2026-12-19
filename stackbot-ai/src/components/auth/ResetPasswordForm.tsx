"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { resetPasswordSchema } from "@/lib/validation";
import { Button, LinkButton } from "@/components/ui/Button";
import { PasswordInput } from "./PasswordInput";
import { PasswordStrengthMeter } from "./PasswordStrengthMeter";

type ResetInput = z.infer<typeof resetPasswordSchema>;

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token, password: "", confirmPassword: "" },
  });

  const passwordVal = watch("password") ?? "";

  if (!token) {
    return (
      <div className="space-y-4">
        <p className="rounded-control border border-fresh/30 bg-fresh-bg px-3.5 py-2.5 text-xs text-ink">
          This password reset link is missing a token.
        </p>
        <LinkButton href="/forgot-password" variant="secondary" className="w-full">
          Request a new reset link
        </LinkButton>
      </div>
    );
  }

  async function onSubmit(values: ResetInput) {
    setServerError(null);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, token }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setServerError(data.error || "Could not reset password.");
        return;
      }
      router.push("/login?reset=1");
    } catch {
      setServerError("Network error while resetting password. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <input type="hidden" {...register("token")} value={token} />

      {serverError && (
        <div
          role="alert"
          aria-live="polite"
          className="space-y-2 rounded-control border border-fresh/30 bg-fresh-bg px-3.5 py-2.5 text-xs text-ink"
        >
          <p>{serverError}</p>
          <Link href="/forgot-password" className="font-medium underline underline-offset-2">
            Request a new reset link
          </Link>
        </div>
      )}

      <div>
        <label htmlFor="reset-password" className="block text-xs font-medium text-ink">
          New password
        </label>
        <div className="mt-1.5">
          <PasswordInput
            id="reset-password"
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
        <label htmlFor="reset-confirm" className="block text-xs font-medium text-ink">
          Confirm new password
        </label>
        <div className="mt-1.5">
          <PasswordInput
            id="reset-confirm"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.confirmPassword)}
            hasError={Boolean(errors.confirmPassword)}
            placeholder="Repeat your new password"
            {...register("confirmPassword")}
          />
        </div>
        {errors.confirmPassword && <p className="mt-1 text-xs text-fresh">{errors.confirmPassword.message}</p>}
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Updating password…" : "Update password"}
      </Button>
    </form>
  );
}
