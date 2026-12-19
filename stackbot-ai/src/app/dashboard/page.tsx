import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-helpers";
import { Navbar } from "@/components/sections/Navbar";
import { LinkButton } from "@/components/ui/Button";

export const metadata = {
  title: "Dashboard — StackBot AI",
};

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar user={user} />
      <main className="mx-auto max-w-content px-4 py-12 sm:px-6">
        <div className="rounded-card border border-line bg-surface p-6">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">Workspace</p>
          <h1 className="mt-1 text-2xl font-semibold text-ink">
            Welcome back, {user.name || user.email}
          </h1>
          <p className="mt-2 text-sm text-muted">
            Compose new verified tool stacks, monitor free-tier quotas, or manage your saved workflows.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <LinkButton href="/#stack-builder">Open Stack Builder</LinkButton>
            <LinkButton href="/stacks/saved" variant="secondary">
              Saved stacks
            </LinkButton>
            <LinkButton href="/account" variant="secondary">
              Account settings
            </LinkButton>
          </div>
        </div>
      </main>
    </div>
  );
}
