import toolsJson from "@/data/tools.json";
import stacksJson from "@/data/stacks.json";
import launchesJson from "@/data/launches.json";
import type { AiTool, CuratedStack, LaunchFeedItem, ToolCategory } from "@/types/stackbot";

const TOOLS = toolsJson as AiTool[];
const STACKS = stacksJson as CuratedStack[];
const LAUNCHES = launchesJson as LaunchFeedItem[];

export const ALL_CATEGORIES: ToolCategory[] = [
  "Coding",
  "Video",
  "Audio",
  "Design",
  "Writing",
  "Research",
  "Automation",
  "Presentations",
];

export function getTools(): AiTool[] {
  return TOOLS;
}

export function getToolById(id: string): AiTool | undefined {
  return TOOLS.find((t) => t.id === id);
}

export function getToolsByCategory(category: ToolCategory | "All"): AiTool[] {
  if (category === "All") return TOOLS;
  return TOOLS.filter((t) => t.category === category);
}

export function getCuratedStacks(): CuratedStack[] {
  return STACKS;
}

export function getLaunches(): LaunchFeedItem[] {
  return LAUNCHES;
}

export function buildStackForPrompt(prompt: string): CuratedStack {
  const q = prompt.toLowerCase().trim();
  if (!q) return STACKS[0];

  const rules: [RegExp, string][] = [
    [/podcast|audio|voice|episode|interview/, "produce-podcast"],
    [/saas|mvp|app|startup|code|ship|backend|website/, "ship-saas"],
    [/thesis|paper|study|research|pdf|essay|literature/, "write-thesis"],
    [/youtube|video|reel|tiktok|clip|edit/, "youtube-video"],
  ];

  for (const [re, stackId] of rules) {
    if (re.test(q)) {
      const found = STACKS.find((s) => s.id === stackId);
      if (found) return { ...found, prompt };
    }
  }

  return {
    id: "custom-workflow",
    prompt,
    title: "Recommended Free-First Stack",
    setupTime: "10 min",
    nodes: [
      {
        step: 1,
        role: "Research",
        toolId: "perplexity",
        alternativeToolIds: ["gemini", "notebooklm"],
        note: "Verify facts and gather primary links",
      },
      {
        step: 2,
        role: "Draft",
        toolId: "claude",
        alternativeToolIds: ["openai", "mistral"],
        note: "Structure outline, copy, or spec",
      },
      {
        step: 3,
        role: "Design",
        toolId: "canva",
        alternativeToolIds: ["ideogram", "gamma"],
        note: "Prepare visuals, slides, or thumbnails",
      },
      {
        step: 4,
        role: "Automate",
        toolId: "n8n",
        alternativeToolIds: ["zapier", "gemini"],
        note: "Connect outputs into repeatable triggers",
      },
    ],
  };
}
