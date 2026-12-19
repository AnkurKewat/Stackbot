import { AuthShell } from "@/components/auth/AuthShell";
import { SignupForm } from "@/components/auth/SignupForm";

export const metadata = {
  title: "Create account — StackBot AI",
};

export default function SignupPage() {
  const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  return (
    <AuthShell
      title="Create your account"
      subtitle="Track AI launches, verify free tiers, and save custom tool stacks."
    >
      <SignupForm googleEnabled={googleEnabled} />
    </AuthShell>
  );
}
