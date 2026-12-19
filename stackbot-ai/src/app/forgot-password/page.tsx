import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata = {
  title: "Reset password — StackBot AI",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      twoColumn={false}
      title="Forgot your password?"
      subtitle="Enter your email address and we will send a 30-minute reset link."
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
