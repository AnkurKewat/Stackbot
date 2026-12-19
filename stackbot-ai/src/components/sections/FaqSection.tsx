import { Accordion, type AccordionItem } from "@/components/ui/Accordion";

const FAQ_ITEMS: AccordionItem[] = [
  {
    id: "discovered",
    question: "How are new AI tools discovered?",
    answer:
      "StackBot polls official release feeds, developer changelogs, open-source repositories, and product directories continuously, indexing valid entries with verified homepage URLs.",
  },
  {
    id: "verified",
    question: "How are free tiers verified?",
    answer:
      "We inspect each provider's pricing page, credit rules, watermark behavior, and card-on-file requirements. Seven-day trials and one-time credit traps are explicitly labeled Limited or Paid rather than Verified free.",
  },
  {
    id: "refresh",
    question: "How often does pricing and limit data refresh?",
    answer:
      "Launch radar runs continuously, and existing catalog entries are re-audited on a 24-hour cycle with UTC verification timestamps.",
  },
  {
    id: "accuracy",
    question: "What if a tool changes pricing or has an inaccuracy?",
    answer:
      "Every change detected against a pricing page triggers a diff review. Users can also flag stale limits directly on any entry, and updates publish with a new verification timestamp.",
  },
  {
    id: "api",
    question: "Is there an API for querying the verified catalog?",
    answer:
      "Yes. Team plans include authenticated REST endpoints returning structured JSON for tools, verified limits, task categories, and curated stacks.",
  },
  {
    id: "sources",
    question: "Where does StackBot source its data?",
    answer:
      "All catalog facts come from primary vendor pricing pages, official API documentation, open-source licenses, and verified changelogs—never ungrounded model guesses.",
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="border-b border-line py-24 sm:py-32">
      <div className="mx-auto max-w-content px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs uppercase tracking-wider text-muted">Docs &amp; FAQ</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
              Common questions
            </h2>
            <p className="mt-3 text-sm text-muted">
              Details on our verification cadence, data sources, and API access.
            </p>
          </div>
          <div className="lg:col-span-8">
            <Accordion items={FAQ_ITEMS} />
          </div>
        </div>
      </div>
    </section>
  );
}
