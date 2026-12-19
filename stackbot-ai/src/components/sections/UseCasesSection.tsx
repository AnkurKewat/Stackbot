"use client";

import { useState } from "react";
import { getToolById } from "@/lib/data";
import { FreeTierBadge } from "@/components/ui/Badge";
import { LogoTile } from "@/components/ui/LogoTile";
import { Tabs, type TabOption } from "@/components/ui/Tabs";

type RoleId = "creators" | "developers" | "students" | "marketers" | "founders" | "researchers";

const ROLE_TABS: TabOption<RoleId>[] = [
  { id: "creators", label: "Creators" },
  { id: "developers", label: "Developers" },
  { id: "students", label: "Students" },
  { id: "marketers", label: "Marketers" },
  { id: "founders", label: "Founders" },
  { id: "researchers", label: "Researchers" },
];

const ROLE_DATA: Record<RoleId, { task: string; cost: string; items: { toolId: string; role: string }[] }> = {
  creators: {
    task: "Produce two weekly video essays with voiceover and clean 1080p exports",
    cost: "$0 / month",
    items: [
      { toolId: "claude", role: "Script & pacing" },
      { toolId: "elevenlabs", role: "Narration" },
      { toolId: "capcut", role: "Timeline & captions" },
      { toolId: "ideogram", role: "Thumbnail typography" },
    ],
  },
  developers: {
    task: "Build and test a full-stack web app with local offline fallback",
    cost: "$0 / month",
    items: [
      { toolId: "v0", role: "UI components" },
      { toolId: "cursor", role: "Multi-file IDE" },
      { toolId: "gemini", role: "Free API tier" },
      { toolId: "ollama", role: "Offline local LLM" },
    ],
  },
  students: {
    task: "Synthesize 35 lecture PDFs into exam notes and a defense presentation",
    cost: "$0 / month",
    items: [
      { toolId: "notebooklm", role: "Grounded PDF Q&A" },
      { toolId: "perplexity", role: "Primary citations" },
      { toolId: "claude", role: "Structured review" },
      { toolId: "gamma", role: "Slide deck" },
    ],
  },
  marketers: {
    task: "Repurpose one launch post into social graphics, short clips, and CRM triggers",
    cost: "$0 / month",
    items: [
      { toolId: "openai", role: "Channel copy" },
      { toolId: "canva", role: "Branded assets" },
      { toolId: "runway", role: "Motion B-roll" },
      { toolId: "zapier", role: "Two-step automation" },
    ],
  },
  founders: {
    task: "Validate an MVP landing page, automated onboarding, and pitch deck",
    cost: "$0 / month",
    items: [
      { toolId: "v0", role: "Landing UI" },
      { toolId: "cursor", role: "Backend wiring" },
      { toolId: "n8n", role: "Webhook flows" },
      { toolId: "gamma", role: "Investor deck" },
    ],
  },
  researchers: {
    task: "Audit primary literature, transcribe interviews, and summarize findings",
    cost: "$0 / month",
    items: [
      { toolId: "perplexity", role: "Literature search" },
      { toolId: "notebooklm", role: "Source synthesis" },
      { toolId: "whisper", role: "Local transcription" },
      { toolId: "gemini", role: "Long-context tables" },
    ],
  },
};

export function UseCasesSection() {
  const [role, setRole] = useState<RoleId>("creators");
  const current = ROLE_DATA[role];

  return (
    <section className="border-b border-line py-24 sm:py-32">
      <div className="mx-auto max-w-content px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-wider text-muted">Use cases</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Stacks built around real constraints
            </h2>
            <p className="mt-4 text-base text-muted">
              Select a role to inspect a typical task and the exact four tools matched to complete it without
              surprise paywalls.
            </p>
          </div>

          <div className="lg:col-span-7">
            <Tabs
              items={ROLE_TABS}
              value={role}
              onChange={setRole}
              ariaLabel="Select role use case"
            />

            <div className="mt-5 rounded-card border border-line bg-surface p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-4">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-muted">Example task</span>
                  <p className="mt-1 text-base font-medium text-ink">{current.task}</p>
                </div>
                <span className="font-mono text-xs font-semibold text-verified">{current.cost}</span>
              </div>

              <ul className="divide-y divide-line">
                {current.items.map((entry) => {
                  const tool = getToolById(entry.toolId);
                  if (!tool) return null;
                  return (
                    <li key={tool.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                      <div className="flex items-center gap-3">
                        <LogoTile brandKey={tool.brandKey} name={tool.name} size="sm" />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-ink">{tool.name}</span>
                            <span className="font-mono text-[11px] text-muted">· {entry.role}</span>
                          </div>
                          <p className="font-mono text-[11px] text-muted">{tool.freeLimitSummary}</p>
                        </div>
                      </div>
                      <FreeTierBadge status={tool.freeTierStatus} label={tool.freeTierLabel} />
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
