import {
  siAnthropic,
  siCanva,
  siElevenlabs,
  siFigma,
  siGithub,
  siGithubcopilot,
  siGooglegemini,
  siGrammarly,
  siHuggingface,
  siN8n,
  siNotion,
  siOllama,
  siOpenai,
  siPerplexity,
  siReplit,
  siSuno,
  siVercel,
  siZapier,
} from "simple-icons";

interface BrandRecord {
  path: string;
  hex: string;
  title: string;
}

const BRANDS: Record<string, BrandRecord> = {
  openai: { path: siOpenai.path, hex: siOpenai.hex, title: siOpenai.title },
  anthropic: { path: siAnthropic.path, hex: siAnthropic.hex, title: siAnthropic.title },
  googlegemini: { path: siGooglegemini.path, hex: siGooglegemini.hex, title: siGooglegemini.title },
  perplexity: { path: siPerplexity.path, hex: siPerplexity.hex, title: siPerplexity.title },
  vercel: { path: siVercel.path, hex: siVercel.hex, title: "Vercel v0" },
  github: { path: siGithub.path, hex: siGithub.hex, title: siGithub.title },
  githubcopilot: { path: siGithubcopilot.path, hex: siGithubcopilot.hex, title: siGithubcopilot.title },
  ollama: { path: siOllama.path, hex: siOllama.hex, title: siOllama.title },
  canva: { path: siCanva.path, hex: siCanva.hex, title: siCanva.title },
  elevenlabs: { path: siElevenlabs.path, hex: siElevenlabs.hex, title: siElevenlabs.title },
  huggingface: { path: siHuggingface.path, hex: siHuggingface.hex, title: siHuggingface.title },
  n8n: { path: siN8n.path, hex: siN8n.hex, title: siN8n.title },
  zapier: { path: siZapier.path, hex: siZapier.hex, title: siZapier.title },
  notion: { path: siNotion.path, hex: siNotion.hex, title: siNotion.title },
  figma: { path: siFigma.path, hex: siFigma.hex, title: siFigma.title },
  suno: { path: siSuno.path, hex: siSuno.hex, title: siSuno.title },
  replit: { path: siReplit.path, hex: siReplit.hex, title: siReplit.title },
  grammarly: { path: siGrammarly.path, hex: siGrammarly.hex, title: siGrammarly.title },
  cursor: {
    title: "Cursor",
    hex: "111113",
    path: "M11.93 2 3 7.15v9.7L11.93 22l8.93-5.15v-9.7L11.93 2zm7.07 6.08-7.07 11.6L12 12.2 4.93 8.08 12 3.98l7 4.1z",
  },
  midjourney: {
    title: "Midjourney",
    hex: "111113",
    path: "M3 18.5c4.5-2.5 13.5-2.5 18 0-2.2 2.2-5.4 3.5-9 3.5s-6.8-1.3-9-3.5zM8 15C8.5 9.5 11.5 5 15.5 3c-1 4.5-.8 8.5.5 12H8zm-3.5-.5c.5-3.5 2-6.3 4.3-8-.5 2.8-.4 5.5.4 8H4.5z",
  },
  ideogram: {
    title: "Ideogram",
    hex: "111113",
    path: "M4 4h4v16H4V4zm6 0h5.5a5.5 5.5 0 0 1 0 11H10V4zm0 11h6v5h-6v-5z",
  },
  runway: {
    title: "Runway",
    hex: "111113",
    path: "M3 5h10a5 5 0 0 1 0 10H8l5 4H8.5L4 14.5V19H3V5zm3 3v4h6.5a2 2 0 1 0 0-4H6zm11-3h4v14h-4V5z",
  },
  descript: {
    title: "Descript",
    hex: "0066FF",
    path: "M4 4h7.5a7.5 7.5 0 0 1 0 15H4V4zm3.5 3.5v8h4a4 4 0 0 0 0-8h-4z",
  },
  capcut: {
    title: "CapCut",
    hex: "111113",
    path: "M4 6l12 6-12 6V6zm13 0h3v12h-3V6z",
  },
  gamma: {
    title: "Gamma",
    hex: "4F46E5",
    path: "M4 5h16v3.5H7.5v3.5h9v3.5h-9V19H4V5z",
  },
  notebooklm: {
    title: "NotebookLM",
    hex: "0E7C4A",
    path: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm3 5v8h2.2V11l4 5H16V8h-2.2v5l-4-5H8z",
  },
  mistral: {
    title: "Mistral",
    hex: "F97316",
    path: "M3 4h4v3.5h3V11h4V7.5h3V4h4v16h-4v-5.5h-3V18h-4v-3.5H7V20H3V4z",
  },
  stability: {
    title: "Stability AI",
    hex: "5E5CE6",
    path: "M12 2l8.5 5v10L12 22l-8.5-5V7L12 2zm0 4.2L7.2 9v6l4.8 2.8 4.8-2.8V9L12 6.2z",
  },
};

export function hasBrandIcon(brandKey?: string): boolean {
  if (!brandKey) return false;
  return Boolean(BRANDS[brandKey.toLowerCase()]);
}

interface LogoTileProps {
  brandKey: string;
  name?: string;
  size?: "sm" | "md" | "lg";
  grayscale?: boolean;
  className?: string;
}

export function LogoTile({
  brandKey,
  name,
  size = "md",
  grayscale = false,
  className = "",
}: LogoTileProps) {
  const brand = BRANDS[brandKey.toLowerCase()];
  const boxCls =
    size === "sm"
      ? "h-8 w-8 rounded-control"
      : size === "lg"
      ? "h-14 w-14 rounded-card"
      : "h-9 w-9 rounded-control";
  const iconPx = size === "sm" ? 15 : size === "lg" ? 24 : 17;

  const isNeutralHex = brand && ["000000", "111113", "181717"].includes(brand.hex.toUpperCase());

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center border border-line bg-surface ${boxCls} ${className}`}
      aria-hidden="true"
    >
      {brand ? (
        <svg
          width={iconPx}
          height={iconPx}
          viewBox="0 0 24 24"
          className={
            grayscale
              ? "fill-muted transition-colors duration-150"
              : isNeutralHex
              ? "fill-ink"
              : ""
          }
          style={!grayscale && !isNeutralHex ? { fill: `#${brand.hex}` } : undefined}
        >
          <path d={brand.path} />
        </svg>
      ) : (
        <span className="font-mono text-sm font-semibold text-ink">
          {(name ?? brandKey).slice(0, 1).toUpperCase()}
        </span>
      )}
    </span>
  );
}
