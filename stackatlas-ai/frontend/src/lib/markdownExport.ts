import type { SavedStack, StackRecommendation, Tool, WorkflowStep } from "@/types/stackatlas";
import { PRICING_LABEL } from "./constants";

/** Returns the URL only when it uses http(s); otherwise null (blocks javascript:, data:, etc.). */
export function safeExternalUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") return parsed.toString();
    return null;
  } catch {
    return null;
  }
}

function escapeMarkdownLinkLabel(label: string): string {
  return label.replace(/[[\]]/g, "\\$&");
}

function formatToolHeading(name: string, url?: string | null): string {
  const safeUrl = safeExternalUrl(url);
  if (!safeUrl) return `**${name}**`;
  return `**[${escapeMarkdownLinkLabel(name)}](${safeUrl})**`;
}

function formatWorkflowGuideSection(steps?: WorkflowStep[]): string[] {
  if (!steps || steps.length === 0) return [];
  const lines = ["", "## Workflow Guide", ""];
  steps.forEach((item, index) => {
    const stepNum = item.step || index + 1;
    lines.push(`${stepNum}. **${item.title}** (_${item.tool}_)`);
    lines.push(`   ${item.instruction}`);
  });
  return lines;
}

function formatPricingDetails(tool?: Tool, fallbackNote?: string): string {
  if (fallbackNote) return fallbackNote;
  if (!tool) return "Pricing details unavailable";
  const parts: string[] = [PRICING_LABEL[tool.pricing_tier]];
  if (tool.free_tier_limits) parts.push(`Free tier: ${tool.free_tier_limits}`);
  if (tool.starting_price) parts.push(`Starting price: ${tool.starting_price}`);
  return parts.join(" · ");
}

export interface RecommendedMarkdownInput {
  stackTitle: string;
  overview: string;
  goal?: string;
  recommendations: StackRecommendation[];
  workflowGuide?: WorkflowStep[];
  toolsById: Map<number, Tool>;
}

export function buildRecommendedStackMarkdown({
  stackTitle,
  overview,
  goal,
  recommendations,
  workflowGuide,
  toolsById,
}: RecommendedMarkdownInput): string {
  const lines: string[] = [`# ${stackTitle}`, ""];

  if (goal?.trim()) {
    lines.push(`> **Goal:** ${goal.trim()}`, "");
  }
  if (overview.trim()) {
    lines.push(overview.trim(), "");
  }

  lines.push("## Recommended Tools", "");
  recommendations.forEach((rec, index) => {
    const tool = toolsById.get(rec.tool_id);
    lines.push(`${index + 1}. ${formatToolHeading(rec.tool_name, tool?.website_url)} — _${rec.role_in_workflow}_`);
    lines.push(`   - **Why it fits:** ${rec.why_it_fits}`);
    lines.push(`   - **Verified pricing & free tier:** ${formatPricingDetails(tool, rec.pricing_note)}`);
  });

  lines.push(...formatWorkflowGuideSection(workflowGuide));
  lines.push("", "---", "_Generated with StackBot AI_");

  return lines.join("\n");
}

export interface SavedStackMarkdownInput {
  stack: SavedStack;
  toolsById: Map<number, Tool>;
  workflowGuide?: WorkflowStep[];
}

export function buildSavedStackMarkdown({
  stack,
  toolsById,
  workflowGuide,
}: SavedStackMarkdownInput): string {
  const lines: string[] = [`# ${stack.stack_name}`, ""];

  if (stack.goal_description?.trim()) {
    lines.push(`> **Goal:** ${stack.goal_description.trim()}`, "");
  }

  lines.push("## Tools in This Stack", "");
  stack.tool_ids.forEach((id, index) => {
    const tool = toolsById.get(id);
    if (!tool) {
      lines.push(`${index + 1}. **Tool #${id}**`);
      return;
    }
    lines.push(`${index + 1}. ${formatToolHeading(tool.name, tool.website_url)} — ${tool.tagline}`);
    lines.push(`   - **Best for:** ${tool.best_for}`);
    lines.push(`   - **Verified pricing & free tier:** ${formatPricingDetails(tool)}`);
  });

  lines.push(...formatWorkflowGuideSection(workflowGuide ?? stack.workflow_guide));
  lines.push("", "---", "_Saved with StackBot AI_");

  return lines.join("\n");
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy execCommand fallback below.
    }
  }

  if (typeof document === "undefined") return false;
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
