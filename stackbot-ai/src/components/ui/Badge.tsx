import type { FreeTierStatus } from "@/types/stackbot";

export function FreeTierBadge({ status, label }: { status: FreeTierStatus; label?: string }) {
  if (status === "verified_free") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-control border border-verified/25 bg-verified-bg px-2 py-0.5 font-mono text-[11px] font-medium text-verified">
        <span className="h-1.5 w-1.5 rounded-full bg-verified" aria-hidden="true" />
        {label ?? "Verified free"}
      </span>
    );
  }
  if (status === "limited_free") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-control border border-line bg-surface-muted px-2 py-0.5 font-mono text-[11px] font-medium text-ink">
        <span className="h-1.5 w-1.5 rounded-full bg-muted" aria-hidden="true" />
        {label ?? "Limited"}
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-control border border-line bg-transparent px-2 py-0.5 font-mono text-[11px] font-medium text-muted">
      {label ?? "Paid"}
    </span>
  );
}

export function NewBadge({ text = "NEW" }: { text?: string }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded-control border border-fresh/30 bg-fresh-bg px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-fresh">
      {text}
    </span>
  );
}
