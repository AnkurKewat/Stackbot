const SUGGEST_TOOL_URL =
  "https://github.com/AnkurKewat/Stackbot/issues/new?title=Tool%20suggestion%3A%20&labels=tool-suggestion";
const REPORT_FREE_TIER_URL =
  "https://github.com/AnkurKewat/Stackbot/issues/new?title=Outdated%20free%20tier%3A%20&labels=free-tier-update";

export function Footer() {
  return (
    <footer className="py-14">
      <div className="mx-auto max-w-content px-4 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 text-ink">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="4" width="18" height="4" rx="2" className="fill-ink" />
                <rect x="5" y="10" width="14" height="4" rx="2" className="fill-ink opacity-75" />
                <rect x="7" y="16" width="10" height="4" rx="2" className="fill-verified" />
              </svg>
              <span className="text-sm font-semibold">StackBot</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Real-time AI tool discovery, free-tier verification, and modular workflow building.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] text-muted">
              <span className="h-2 w-2 animate-pulse rounded-full bg-verified" aria-hidden="true" />
              All systems operational
            </div>
          </div>

          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-muted">Product</h3>
            <ul className="mt-3 space-y-2 text-xs text-muted">
              <li><a href="#discover" className="hover:text-ink">Discover</a></li>
              <li><a href="#stack-builder" className="hover:text-ink">Stack Builder</a></li>
              <li><a href="#launches" className="hover:text-ink">New Launches</a></li>
              <li><a href="#verification" className="hover:text-ink">Free Tiers</a></li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-muted">Resources</h3>
            <ul className="mt-3 space-y-2 text-xs text-muted">
              <li><a href="#pricing" className="hover:text-ink">Pricing</a></li>
              <li><a href="#faq" className="hover:text-ink">Documentation &amp; FAQ</a></li>
              <li>
                <a
                  href={SUGGEST_TOOL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-ink"
                >
                  Suggest a tool
                </a>
              </li>
              <li>
                <a
                  href={REPORT_FREE_TIER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-ink"
                >
                  Report outdated free tier
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-muted">Connect</h3>
            <ul className="mt-3 space-y-2 text-xs text-muted">
              <li>
                <a
                  href="https://github.com/AnkurKewat/Stackbot"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-ink"
                >
                  GitHub
                </a>
              </li>
              <li><a href="https://x.com" target="_blank" rel="noopener noreferrer" className="hover:text-ink">X / Twitter</a></li>
              <li><a href="#waitlist" className="hover:text-ink">Waitlist</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 font-mono text-[11px] text-muted">
          <p>© {new Date().getFullYear()} StackBot AI.</p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={SUGGEST_TOOL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-ink"
            >
              Suggest a tool
            </a>
            <a
              href={REPORT_FREE_TIER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-ink"
            >
              Report outdated free tier
            </a>
          </div>
          <p>All product names and logos are trademarks of their respective owners.</p>
        </div>
      </div>
    </footer>
  );
}
