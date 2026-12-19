import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-helpers";
import { Navbar } from "@/components/sections/Navbar";
import { SavedStacksView } from "@/components/auth/SavedStacksView";

export const metadata = {
  title: "Saved Stacks — StackBot AI",
};

export default async function SavedStacksPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?callbackUrl=/stacks/saved");
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar user={user} />
      <main className="mx-auto max-w-content px-4 py-12 sm:px-6">
        <SavedStacksView />
      </main>
    </div>
  );
}
