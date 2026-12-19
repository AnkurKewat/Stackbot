const STATS = [
  { label: "AI tools tracked", value: "2,418", note: "Across 8 core task categories" },
  { label: "Verified this week", value: "184", note: "Manual & automated limit checks" },
  { label: "Median time to index", value: "11 min", note: "From public launch to catalog" },
];

const QUOTES = [
  {
    quote:
      "Every other directory labeled half of our shortlist 'free' when they only gave a three-day trial. StackBot saved our team a week of testing dead ends.",
    author: "Claire Bennett (Sample user)",
    role: "Product Operations Lead",
  },
  {
    quote:
      "Being able to swap any step in a video workflow and see the exact character or export limit before opening an account is the whole reason we use it.",
    author: "Marcus Cho (Sample user)",
    role: "Independent Course Creator",
  },
  {
    quote:
      "The verification table caught a pricing change on our transcription tool within a day, so we switched to Whisper before hitting the overage bill.",
    author: "Nadia Kowalski (Sample user)",
    role: "Research Engineer",
  },
];

export function SocialProofSection() {
  return (
    <section className="border-b border-line py-24 sm:py-32">
      <div className="mx-auto max-w-content px-4 sm:px-6">
        {/* 3 Key Stats */}
        <div className="grid gap-px overflow-hidden rounded-card border border-line bg-line md:grid-cols-3">
          {STATS.map((stat) => (
            <div key={stat.label} className="bg-surface p-6">
              <p className="font-mono text-xs uppercase tracking-wider text-muted">{stat.label}</p>
              <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-ink sm:text-4xl">
                {stat.value}
              </p>
              <p className="mt-1.5 text-xs text-muted">{stat.note}</p>
            </div>
          ))}
        </div>

        {/* 3 Editorial Pull-Quotes */}
        <div className="mt-14 grid gap-8 lg:grid-cols-3">
          {QUOTES.map((q) => (
            <figure key={q.author} className="flex flex-col justify-between border-l border-line pl-5">
              <blockquote className="text-sm leading-relaxed text-ink">&ldquo;{q.quote}&rdquo;</blockquote>
              <figcaption className="mt-4">
                <div className="text-sm font-medium text-ink">{q.author}</div>
                <div className="font-mono text-[11px] text-muted">{q.role}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
