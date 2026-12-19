import type { RefObject } from "react";
import type { OrbitTool } from "@/data/orbitTools";
import { ToolTile } from "./ToolTile";

interface OrbitRingProps {
  tools: OrbitTool[];
  diameterCss: string;
  radiusCss: string;
  durationSec: number;
  direction: "cw" | "ccw";
  parallaxPx: number;
  ringDelayMs: number;
  newPingToolId: string | null;
  ringRef?: RefObject<HTMLDivElement>;
  className?: string;
}

export function OrbitRing({
  tools,
  diameterCss,
  radiusCss,
  durationSec,
  direction,
  parallaxPx,
  ringDelayMs,
  newPingToolId,
  ringRef,
  className = "",
}: OrbitRingProps) {
  const spinClass = direction === "cw" ? "orbit-spin-cw" : "orbit-spin-ccw";

  return (
    <div
      className={`orbit-parallax-layer pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hover:z-30 focus-within:z-30 ${className}`}
      style={
        {
          "--px": `${-parallaxPx}px`,
          "--py": `${-parallaxPx}px`,
        } as React.CSSProperties
      }
    >
      <div
        className="orbit-ring-enter"
        style={{ animationDelay: `${ringDelayMs}ms` }}
      >
        <div
          ref={ringRef}
          className={`orbit-ring ${spinClass} relative rounded-full border border-dashed border-ink/[0.08]`}
          style={
            {
              width: diameterCss,
              height: diameterCss,
              "--orbit-duration": `${durationSec}s`,
            } as React.CSSProperties
          }
        >
          {tools.map((tool, idx) => {
            const angleDeg = (idx / tools.length) * 360 - 90;
            return (
              <ToolTile
                key={tool.id}
                tool={tool}
                angleDeg={angleDeg}
                radiusCss={radiusCss}
                durationSec={durationSec}
                direction={direction}
                enterDelayMs={ringDelayMs + 100 + idx * 45}
                isNewPing={newPingToolId === tool.id}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
