export type PricingTier = "free" | "freemium" | "paid" | "open_source";
export type PricingFilter = "all" | PricingTier;
export type ToolStatus = "published" | "pending_review";

export interface Task {
  id: number;
  slug: string;
  name: string;
  description: string;
}

export interface Tool {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  website_url: string;
  pricing_tier: PricingTier;
  free_tier_limits: string | null;
  starting_price: string | null;
  best_for: string;
  pros: string[];
  cons: string[];
  tasks: string[];
  task_slugs: string[];
  is_featured: boolean;
  status?: ToolStatus;
  source?: string;
}

export interface ToolFilters {
  task?: string;
  pricing?: PricingFilter;
  search?: string;
}

export interface RecommendRequest {
  goal: string;
  free_only: boolean;
}

export interface StackRecommendation {
  tool_id: number;
  tool_name: string;
  role_in_workflow: string;
  why_it_fits: string;
  pricing_note: string;
}

export interface WorkflowStep {
  step: number;
  title: string;
  tool: string;
  instruction: string;
}

export interface RecommendResponse {
  stack_title: string;
  overview: string;
  recommendations: StackRecommendation[];
  workflow_guide?: WorkflowStep[];
}

export interface SavedStack {
  id: number;
  stack_name: string;
  goal_description: string | null;
  tool_ids: number[];
  workflow_guide?: WorkflowStep[];
}

export interface CreateStackRequest {
  stack_name: string;
  goal_description: string;
  tool_ids: number[];
}

/** Values used to pre-fill the "Save stack" dialog. */
export interface StackDraft {
  name: string;
  goal: string;
  toolIds: number[];
  workflowGuide?: WorkflowStep[];
}

export interface SyncToolResultItem {
  id: number;
  slug: string;
  name: string;
  website_url: string;
  pricing_tier: PricingTier;
  task_slugs: string[];
  status: ToolStatus;
  source: string;
}

export interface SyncToolsSkippedItem {
  name: string;
  slug: string | null;
  website_url: string | null;
  reason: string;
}

export interface SyncToolsResponse {
  ok: boolean;
  grounded_search: boolean;
  warning?: string;
  status_assigned: ToolStatus;
  discovered_count: number;
  added_count: number;
  skipped_count: number;
  added: SyncToolResultItem[];
  skipped: SyncToolsSkippedItem[];
  grounding_sources: { title: string; uri: string }[];
}
