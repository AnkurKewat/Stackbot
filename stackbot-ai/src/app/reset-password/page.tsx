import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata = {
  title: "Choose a new password — StackBot AI",
};

export default function ResetPasswordPage() {
  return (
    <AuthShell
      twoColumn={false}
      title="Set a new password"
      subtitle="Choose a strong password of at least 10 characters. All existing sessions will be signed out."
    >
      <Suspense fallback={<div className="h-32 animate-pulse rounded bg-surface-muted" />}>
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
