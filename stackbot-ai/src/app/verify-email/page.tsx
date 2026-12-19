import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { VerifyEmailClient } from "@/components/auth/VerifyEmailClient";

export const metadata = {
  title: "Verify email — StackBot AI",
};

export default function VerifyEmailPage() {
  return (
    <AuthShell
      twoColumn={false}
      title="Verify your email"
      subtitle="Email verification is required before signing in with a password."
    >
      <Suspense fallback={<div className="h-32 animate-pulse rounded bg-surface-muted" />}>
        <VerifyEmailClient />
      </Suspense>
    </AuthShell>
  );
}
