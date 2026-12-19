"use client";

import { useState, type FormEvent } from "react";
import type { SavedStack, StackDraft, Tool } from "@/types/stackatlas";
import { createStack, errorMessage } from "@/lib/api";
import { saveWorkflowGuideForStack } from "@/lib/workflowGuideStorage";
import { btnPrimary, btnSecondary, Chip, ErrorBanner, inputCls } from "./ui";
import { Modal } from "./Modal";

interface Props {
  open: boolean;
  draft: StackDraft;
  toolsById: Map<number, Tool>;
  onClose: () => void;
  onSaved: (stack: SavedStack) => void;
}

function SaveForm({ draft, toolsById, onClose, onSaved }: Omit<Props, "open">) {
  const [name, setName] = useState(draft.name.slice(0, 150));
  const [goal, setGoal] = useState(draft.goal);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || saving) return;
    setSaving(true);
    setError(null);
    try {
      const stack = await createStack({
        stack_name: name.trim(),
        goal_description: goal.trim(),
        tool_ids: draft.toolIds,
      });
      saveWorkflowGuideForStack(stack.id, draft.workflowGuide);
      onSaved(
        draft.workflowGuide?.length
          ? { ...stack, workflow_guide: draft.workflowGuide }
          : stack
      );
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="p-6">
      <div className="flex items-start justify-between gap-4">
        <h2 id="save-stack-title" className="text-xl font-bold text-slate-900">
          Save this stack
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close save dialog"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
        >
          ✕
        </button>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="stack-name" className="block text-sm font-medium text-slate-800">
            Stack name <span aria-hidden="true">*</span>
          </label>
          <input
            id="stack-name"
            data-autofocus
            required
            maxLength={150}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`${inputCls} mt-1.5`}
          />
        </div>

        <div>
          <label htmlFor="stack-goal" className="block text-sm font-medium text-slate-800">
            Goal <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <textarea
            id="stack-goal"
            rows={3}
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className={`${inputCls} mt-1.5 resize-y`}
          />
        </div>

        <div>
          <p className="text-sm font-medium text-slate-800">
            Tools in this stack ({draft.toolIds.length})
          </p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {draft.toolIds.map((id) => (
              <li key={id}>
                <Chip>{toolsById.get(id)?.name ?? `Tool #${id}`}</Chip>
              </li>
            ))}
          </ul>
        </div>

        {error && <ErrorBanner message={error} />}
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={onClose} className={btnSecondary}>
          Cancel
        </button>
        <button type="submit" disabled={saving || !name.trim()} className={btnPrimary}>
          {saving ? "Saving…" : "Save stack"}
        </button>
      </div>
    </form>
  );
}

export function SaveStackDialog({ open, ...rest }: Props) {
  return (
    <Modal open={open} onClose={rest.onClose} labelledBy="save-stack-title">
      <SaveForm {...rest} />
    </Modal>
  );
}
