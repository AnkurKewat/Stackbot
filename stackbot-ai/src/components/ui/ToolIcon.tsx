"use client";

import { useState } from "react";
import { getMonogramColors, getToolIconUrl, getToolMonogram } from "@/lib/tool-icon";
import { hasBrandIcon, LogoTile } from "./LogoTile";

interface ToolIconProps {
  name: string;
  url?: string | null;
  brandKey?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<ToolIconProps["size"]>, { box: string; img: string; text: string }> = {
  sm: { box: "h-8 w-8 rounded-control", img: "h-4 w-4", text: "text-[11px]" },
  md: { box: "h-9 w-9 rounded-control", img: "h-5 w-5", text: "text-xs" },
  lg: { box: "h-14 w-14 rounded-card", img: "h-7 w-7", text: "text-base" },
};

export function ToolIcon({ name, url, brandKey, size = "md", className = "" }: ToolIconProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  // 1. Preserve custom local/brand SVGs mapped by brandKey first.
  if (brandKey && hasBrandIcon(brandKey)) {
    return <LogoTile brandKey={brandKey} name={name} size={size} className={className} />;
  }

  const sizeCfg = SIZE_CLASSES[size];
  const iconUrl = getToolIconUrl(url, brandKey);
  const showFavicon = Boolean(iconUrl && failedSrc !== iconUrl);

  // 2. Render crisp website favicon when available and not errored.
  if (showFavicon && iconUrl) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-line bg-surface ${sizeCfg.box} ${className}`}
        aria-hidden="true"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={iconUrl}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(iconUrl)}
          className={`${sizeCfg.img} rounded-sm object-contain`}
        />
      </span>
    );
  }

  // 3. Deterministic styled monogram fallback so zero broken images ever appear.
  const monogram = getToolMonogram(name);
  const colors = getMonogramColors(name);

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center border border-black/5 font-mono font-semibold tracking-tight ${sizeCfg.box} ${sizeCfg.text} ${className}`}
      style={{ backgroundColor: colors.bg, color: colors.text }}
      aria-hidden="true"
    >
      {monogram}
    </span>
  );
}
