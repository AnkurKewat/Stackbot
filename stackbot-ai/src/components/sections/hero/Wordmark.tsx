import { LinkButton } from "@/components/ui/Button";

const LETTERS = "StackBot".split("");

export function Wordmark() {
  return (
    <div className="relative z-20 mx-auto flex max-w-2xl flex-col items-center px-4 text-center">
      {/* Subtle static backdrop clearing so orbiting icons never impair center readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-10 -inset-y-8 -z-10 rounded-full bg-canvas/85"
      />

      {/* Three stacked rounded bars mark */}
      <div className="mb-4 flex items-center justify-center">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="4" width="18" height="4" rx="2" className="fill-ink" />
          <rect x="5" y="10" width="14" height="4" rx="2" className="fill-ink opacity-75" />
          <rect x="7" y="16" width="10" height="4" rx="2" className="fill-verified" />
        </svg>
      </div>

      {/* Main H1 Wordmark with letter-by-letter rise-in + one-time sheen sweep */}
      <div className="relative overflow-hidden py-1">
        <h1 className="hero-wordmark font-semibold text-ink">
          {LETTERS.map((char, idx) => (
            <span
              key={`${char}-${idx}`}
              className="wordmark-letter"
              style={{ animationDelay: `${idx * 40}ms` }}
            >
              {char}
            </span>
          ))}
        </h1>

        <span
          aria-hidden="true"
          className="wordmark-sheen-bar pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/60 to-transparent dark:via-white/20"
        />
      </div>

      <p className="mt-4 max-w-lg text-base text-muted sm:text-[17px]">
        Find, verify and stack the right AI tools for any task.
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <LinkButton href="#stack-builder">Build my stack</LinkButton>
        <LinkButton href="#launches" variant="secondary">
          See new launches
        </LinkButton>
      </div>
    </div>
  );
}
