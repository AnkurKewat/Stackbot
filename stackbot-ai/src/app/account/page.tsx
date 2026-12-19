import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-helpers";
import { Navbar } from "@/components/sections/Navbar";
import { AccountPanel } from "@/components/auth/AccountPanel";

export const metadata = {
  title: "Account — StackBot AI",
};

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?callbackUrl=/account");
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar user={user} />
      <main className="mx-auto max-w-content px-4 py-12 sm:px-6">
        <div className="max-w-3xl">
          <AccountPanel user={user} />
        </div>
      </main>
    </div>
  );
}
