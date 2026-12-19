import type { PricingFilter, PricingTier } from "@/types/stackatlas";

export const MAX_COMPARE = 4;
export const CATALOG_PAGE_SIZE = 12;

export const PRICING_LABEL: Record<PricingTier, string> = {
  free: "Free",
  freemium: "Freemium",
  paid: "Paid",
  open_source: "Open source",
};

export const PRICING_FILTERS: { value: PricingFilter; label: string }[] = [
  { value: "all", label: "All pricing" },
  { value: "free", label: PRICING_LABEL.free },
  { value: "freemium", label: PRICING_LABEL.freemium },
  { value: "paid", label: PRICING_LABEL.paid },
  { value: "open_source", label: PRICING_LABEL.open_source },
];

export const EXAMPLE_GOALS = [
  "Make a slide deck and voiceover for a product demo",
  "Build and ship a full-stack app on a student budget",
  "Research a topic and turn my notes into a study guide",
];

// TODO: Replace this placeholder URL with your own GitHub Issues page or mailto: address before launch.
export const FEEDBACK_URL =
  "https://github.com/your-username/stackbot-ai/issues/new?title=Tool%20suggestion%20or%20issue";
