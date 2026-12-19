import type { OrbitTool } from "@/data/orbitTools";
import { LogoTile } from "@/components/ui/LogoTile";

interface ToolTileProps {
  tool: OrbitTool;
  angleDeg: number;
  radiusCss: string;
  durationSec: number;
  direction: "cw" | "ccw";
  enterDelayMs: number;
  isNewPing?: boolean;
}

export function ToolTile({
  tool,
  angleDeg,
  radiusCss,
  durationSec,
  direction,
  enterDelayMs,
  isNewPing = false,
}: ToolTileProps) {
  // Tile counter-rotates opposite to its parent ring so the logo always stays upright
  const counterClass = direction === "cw" ? "orbit-spin-ccw" : "orbit-spin-cw";

  return (
    <div
      className="orbit-icon-enter pointer-events-none absolute left-1/2 top-1/2"
      style={{
        animationDelay: `${enterDelayMs}ms`,
        transform: `translate(-50%, -50%) rotate(${angleDeg}deg) translateX(${radiusCss}) rotate(${-angleDeg}deg)`,
      }}
    >
      <div
        className={counterClass}
        style={{ "--orbit-duration": `${durationSec}s` } as React.CSSProperties}
      >
        <a
          href={tool.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${tool.name} on StackBot`}
          className="group/tile pointer-events-auto relative block rounded-card focus:outline-none"
        >
          <span className="relative flex h-[52px] w-[52px] items-center justify-center rounded-card border border-line bg-white shadow-[0_2px_10px_rgba(17,17,19,0.06)] transition-transform duration-150 ease-out group-hover/tile:scale-[1.18] group-focus-visible/tile:scale-[1.18] dark:bg-[#17171A] dark:shadow-[0_4px_14px_rgba(0,0,0,0.45)] md:h-14 md:w-14">
            <LogoTile
              brandKey={tool.brandKey}
              name={tool.name}
              size="md"
              className="border-0 bg-transparent"
            />
          </span>

          {/* Occasional orange NEW launch ping */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -right-1.5 -top-1.5 rounded-[5px] bg-fresh px-1 py-0.5 font-mono text-[9px] font-semibold leading-none tracking-wide text-white transition-[opacity,transform] duration-200 ${
              isNewPing ? "scale-100 opacity-100" : "scale-75 opacity-0"
            }`}
          >
            NEW
          </span>

          {/* Hover / keyboard-focus tooltip */}
          <span
            role="tooltip"
            className="pointer-events-none absolute left-1/2 top-full z-40 mt-2.5 w-44 -translate-x-1/2 rounded-control border border-line bg-surface px-3 py-2 text-left opacity-0 shadow-[0_10px_28px_rgba(17,17,19,0.12)] transition-[opacity,transform] duration-150 group-hover/tile:translate-y-0 group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100 dark:shadow-[0_10px_28px_rgba(0,0,0,0.65)]"
          >
            <span className="block truncate text-xs font-semibold text-ink">{tool.name}</span>
            <span className="block truncate font-mono text-[10px] text-muted">{tool.category}</span>
            <span className="mt-1 inline-flex items-center gap-1.5 font-mono text-[10px] text-ink">
              <span
                className={`h-1.5 w-1.5 rounded-full ${tool.freeVerified ? "bg-verified" : "bg-muted"}`}
                aria-hidden="true"
              />
              {tool.freeVerified ? "Free tier verified" : "Limited / Paid"}
            </span>
          </span>
        </a>
      </div>
    </div>
  );
}
