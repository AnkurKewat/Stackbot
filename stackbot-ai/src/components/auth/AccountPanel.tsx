"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import type { AuthUserSummary } from "@/lib/auth-helpers";
import { changePasswordSchema } from "@/lib/validation";
import { signOutAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/Button";
import { PasswordInput } from "./PasswordInput";
import { PasswordStrengthMeter } from "./PasswordStrengthMeter";
import { ToastBanner } from "./ToastBanner";

type ChangePwInput = z.infer<typeof changePasswordSchema>;

export function AccountPanel({ user }: { user: AuthUserSummary }) {
  const [toast, setToast] = useState<{ msg: string; tone: "success" | "error" } | null>(null);
  const [revokingAll, setRevokingAll] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePwInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const newPw = watch("newPassword") ?? "";

  async function onChangePassword(values: ChangePwInput) {
    setPwError(null);
    try {
      const res = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPwError(data.error || "Could not update password.");
        return;
      }
      reset();
      setToast({ msg: "Password updated. Other sessions have been signed out.", tone: "success" });
    } catch {
      setPwError("Network error while updating password.");
    }
  }

  async function handleSignOutAll() {
    if (revokingAll) return;
    setRevokingAll(true);
    try {
      const res = await fetch("/api/account/sessions", { method: "POST" });
      if (!res.ok) {
        setToast({ msg: "Could not revoke sessions.", tone: "error" });
        setRevokingAll(false);
        return;
      }
      await signOut({ callbackUrl: "/login" });
    } catch {
      setToast({ msg: "Network error revoking sessions.", tone: "error" });
      setRevokingAll(false);
    }
  }

  async function handleDeleteAccount() {
    if (deleting) return;
    setDeleting(true);
    try {
      const res = await fetch("/api/account", { method: "DELETE" });
      if (!res.ok) {
        setToast({ msg: "Could not delete account.", tone: "error" });
        setDeleting(false);
        return;
      }
      await signOut({ callbackUrl: "/?signedOut=1" });
    } catch {
      setToast({ msg: "Network error deleting account.", tone: "error" });
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-8">
      <ToastBanner
        message={toast?.msg ?? null}
        tone={toast?.tone}
        onDismiss={() => setToast(null)}
      />

      {/* Profile Summary */}
      <section className="rounded-card border border-line bg-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-muted">Profile</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
              {user.name || "StackBot Member"}
            </h1>
            <p className="mt-1 font-mono text-xs text-muted">{user.email}</p>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-control border border-verified/25 bg-verified-bg px-2.5 py-1 font-mono text-xs font-medium text-verified">
            <span className="h-1.5 w-1.5 rounded-full bg-verified" aria-hidden="true" />
            {user.emailVerified ? "Verified" : "Unverified"}
          </span>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-5">
          <form action={signOutAction}>
            <Button type="submit" variant="secondary">
              Sign out
            </Button>
          </form>
          <Button
            type="button"
            variant="secondary"
            disabled={revokingAll}
            onClick={() => void handleSignOutAll()}
          >
            {revokingAll ? "Revoking sessions…" : "Sign out of all devices"}
          </Button>
        </div>
      </section>

      {/* Change Password */}
      <section className="rounded-card border border-line bg-surface p-6">
        <h2 className="text-lg font-semibold text-ink">
          {user.hasPassword ? "Change password" : "Set a password"}
        </h2>
        <p className="mt-1 text-sm text-muted">
          Updating your password invalidates all existing sessions and sends a confirmation email.
        </p>

        <form onSubmit={handleSubmit(onChangePassword)} noValidate className="mt-5 max-w-md space-y-4">
          {pwError && (
            <div
              role="alert"
              aria-live="polite"
              className="rounded-control border border-fresh/30 bg-fresh-bg px-3.5 py-2.5 text-xs text-ink"
            >
              {pwError}
            </div>
          )}

          {user.hasPassword && (
            <div>
              <label htmlFor="current-pw" className="block text-xs font-medium text-ink">
                Current password
              </label>
              <div className="mt-1.5">
                <PasswordInput
                  id="current-pw"
                  autoComplete="current-password"
                  hasError={Boolean(errors.currentPassword)}
                  {...register("currentPassword")}
                />
              </div>
              {errors.currentPassword && (
                <p className="mt-1 text-xs text-fresh">{errors.currentPassword.message}</p>
              )}
            </div>
          )}

          <div>
            <label htmlFor="new-pw" className="block text-xs font-medium text-ink">
              New password
            </label>
            <div className="mt-1.5">
              <PasswordInput
                id="new-pw"
                autoComplete="new-password"
                hasError={Boolean(errors.newPassword)}
                {...register("newPassword")}
              />
            </div>
            <PasswordStrengthMeter password={newPw} />
            {errors.newPassword && (
              <p className="mt-1 text-xs text-fresh">{errors.newPassword.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="confirm-pw" className="block text-xs font-medium text-ink">
              Confirm new password
            </label>
            <div className="mt-1.5">
              <PasswordInput
                id="confirm-pw"
                autoComplete="new-password"
                hasError={Boolean(errors.confirmPassword)}
                {...register("confirmPassword")}
              />
            </div>
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-fresh">{errors.confirmPassword.message}</p>
            )}
          </div>

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Updating password…" : "Update password"}
          </Button>
        </form>
      </section>

      {/* Danger Zone: Delete Account */}
      <section className="rounded-card border border-line bg-surface p-6">
        <h2 className="text-lg font-semibold text-ink">Delete account</h2>
        <p className="mt-1 text-sm text-muted">
          Permanently remove your profile, OAuth links, and active sessions. This action cannot be undone.
        </p>

        {!deleteOpen ? (
          <div className="mt-4">
            <Button type="button" variant="secondary" onClick={() => setDeleteOpen(true)}>
              Delete account
            </Button>
          </div>
        ) : (
          <div
            role="alertdialog"
            aria-labelledby="delete-confirm-title"
            className="mt-4 rounded-control border border-fresh/35 bg-fresh-bg p-4"
          >
            <p id="delete-confirm-title" className="text-sm font-medium text-ink">
              Confirm permanent account deletion
            </p>
            <p className="mt-1 text-xs text-muted">
              Are you sure you want to permanently delete {user.email}?
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <Button
                type="button"
                disabled={deleting}
                onClick={() => void handleDeleteAccount()}
                className="!border-fresh !bg-fresh !text-white"
              >
                {deleting ? "Deleting…" : "Yes, delete my account"}
              </Button>
              <Button type="button" variant="secondary" disabled={deleting} onClick={() => setDeleteOpen(false)}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
