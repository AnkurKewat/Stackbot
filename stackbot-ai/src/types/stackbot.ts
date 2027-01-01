export type ToolCategory =
  | "Coding"
  | "Video"
  | "Audio"
  | "Design"
  | "Writing"
  | "Research"
  | "Automation"
  | "Presentations";

export type FreeTierStatus = "verified_free" | "limited_free" | "paid_only";

export interface AiTool {
  id: string;
  slug: string;
  name: string;
  brandKey: string;
  tagline: string;
  category: ToolCategory;
  rating: number;
  freeTierStatus: FreeTierStatus;
  freeTierLabel: string;
  freeLimitSummary: string;
  resets: string;
  creditCardRequired: boolean;
  lastVerified: string;
  monthlyPrice: string;
  monthlyCostNumber: number;
  url: string;
  iconUrl?: string | null;
}

export interface StackNode {
  step: number;
  role: string;
  toolId: string;
  alternativeToolIds: [string, string];
  note: string;
}

export interface CuratedStack {
  id: string;
  prompt: string;
  title: string;
  setupTime: string;
  nodes: StackNode[];
}

export interface LaunchFeedItem {
  id: string;
  name: string;
  brandKey: string;
  description: string;
  category: ToolCategory;
  launchedAgo: string;
  isNew: boolean;
  freeTierStatus: FreeTierStatus;
  limitText: string;
  url?: string;
}
