"use client";

import type { KeyboardEvent } from "react";

export interface TabOption<T extends string> {
  id: T;
  label: string;
}

interface TabsProps<T extends string> {
  items: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}

export function Tabs<T extends string>({ items, value, onChange, ariaLabel }: TabsProps<T>) {
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const idx = items.findIndex((i) => i.id === value);
    if (e.key === "ArrowRight") {
      e.preventDefault();
      onChange(items[(idx + 1) % items.length].id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      onChange(items[(idx - 1 + items.length) % items.length].id);
    }
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
      className="inline-flex flex-wrap gap-1.5 rounded-control border border-line bg-surface-muted p-1"
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(item.id)}
            className={`min-h-[38px] rounded-[6px] px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
              active
                ? "bg-surface text-ink shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
