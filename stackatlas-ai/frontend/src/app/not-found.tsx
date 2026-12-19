import Link from "next/link";
import { btnPrimary } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-4 py-16">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
          S
        </span>
        <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-indigo-600">
          404 · Page not found
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          The link may be outdated or moved. Head back to StackBot AI to discover tools, compare
          options, or build your next workflow stack.
        </p>
        <div className="mt-6 flex justify-center">
          <Link href="/" className={btnPrimary}>
            Go Home
          </Link>
        </div>
      </div>
    </main>
  );
}
