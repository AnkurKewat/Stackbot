"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ORBIT_TOOLS } from "@/data/orbitTools";
import { OrbitRing } from "./hero/OrbitRing";
import { Wordmark } from "./hero/Wordmark";

interface ConnectorState {
  key: number;
  x1: number;
  y1: number;
}

function getElementRotationDeg(el: HTMLElement | null): number {
  if (!el) return 0;
  const tr = window.getComputedStyle(el).transform;
  if (!tr || tr === "none") return 0;
  const match = tr.match(/matrix\(([^)]+)\)/);
  if (!match) return 0;
  const parts = match[1].split(",").map(Number);
  if (parts.length < 2) return 0;
  return (Math.atan2(parts[1], parts[0]) * 180) / Math.PI;
}

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const desktopInnerRingRef = useRef<HTMLDivElement>(null);

  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [connector, setConnector] = useState<ConnectorState | null>(null);
  const [newPingId, setNewPingId] = useState<string | null>(null);

  const innerTools = useMemo(() => ORBIT_TOOLS.filter((t) => t.ring === "inner"), []);
  const middleTools = useMemo(() => ORBIT_TOOLS.filter((t) => t.ring === "middle"), []);
  const outerTools = useMemo(() => ORBIT_TOOLS.filter((t) => t.ring === "outer"), []);

  // Pause orbits when hero is offscreen or browser tab is hidden
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.01 }
    );
    obs.observe(el);

    const onVisibility = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      obs.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Desktop-only rAF-throttled CSS variable cursor parallax
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canHover || reduced) return;

    let raf = 0;
    let targetX = 0;
    let targetY = 0;

    const onMove = (e: MouseEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        el.style.setProperty("--mx", targetX.toFixed(3));
        el.style.setProperty("--my", targetY.toFixed(3));
      });
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  // Periodic inner-ring connection line (every 4.5s, 1 line at a time)
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !inView || !tabVisible) return;

    let clearTimer = 0;
    const interval = window.setInterval(() => {
      const ringEl = desktopInnerRingRef.current;
      if (!ringEl || window.innerWidth < 768) return;

      const idx = Math.floor(Math.random() * innerTools.length);
      const baseAngle = (idx / innerTools.length) * 360 - 90;
      const currentRot = getElementRotationDeg(ringEl);
      const rad = ((baseAngle + currentRot) * Math.PI) / 180;
      const radiusPx = ringEl.getBoundingClientRect().width / 2;

      setConnector({
        key: Date.now(),
        x1: Math.cos(rad) * radiusPx,
        y1: Math.sin(rad) * radiusPx,
      });

      clearTimer = window.setTimeout(() => setConnector(null), 1450);
    }, 4500);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(clearTimer);
    };
  }, [inView, tabVisible, innerTools.length]);

  // Periodic orange "NEW" ping on one random orbiting tool every ~6s for 2s
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !inView || !tabVisible) return;

    let hideTimer = 0;
    const interval = window.setInterval(() => {
      const pool = window.innerWidth < 768 ? [...innerTools.slice(0, 4), ...middleTools.slice(0, 6)] : ORBIT_TOOLS;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      setNewPingId(pick.id);
      hideTimer = window.setTimeout(() => setNewPingId(null), 2000);
    }, 6000);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(hideTimer);
    };
  }, [inView, tabVisible, innerTools, middleTools]);

  const paused = !inView || !tabVisible;

  return (
    <section
      ref={heroRef}
      id="top"
      className={`relative flex min-h-[calc(100svh-64px)] w-full items-center justify-center overflow-hidden border-b border-line bg-canvas py-16 ${
        paused ? "orbit-paused" : ""
      }`}
    >
      {/* Subtle static radial spotlight behind wordmark (fades in once, no pulsing) */}
      <div
        aria-hidden="true"
        className="hero-spotlight-fade pointer-events-none absolute left-1/2 top-1/2 h-[58vmin] w-[58vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(17,17,19,0.045)_0%,transparent_66%)] dark:bg-[radial-gradient(circle,rgba(255,255,255,0.045)_0%,transparent_66%)]"
      />

      {/* Occasional SVG connection line from one inner-ring icon to center wordmark */}
      {connector && (
        <svg
          key={connector.key}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[12] h-full w-full"
        >
          <line
            x1={`calc(50% + ${connector.x1.toFixed(1)}px)`}
            y1={`calc(50% + ${connector.y1.toFixed(1)}px)`}
            x2="50%"
            y2="50%"
            stroke="currentColor"
            strokeWidth="1"
            className="orbit-connector-line text-verified"
          />
        </svg>
      )}

      {/* Desktop & Tablet Orbit (3 concentric rings: 5, 7, 9 icons) */}
      <div
        aria-hidden="false"
        className="pointer-events-none absolute inset-0 z-10 hidden md:block"
      >
        <OrbitRing
          ringRef={desktopInnerRingRef}
          tools={innerTools}
          diameterCss="44vmin"
          radiusCss="22vmin"
          durationSec={60}
          direction="cw"
          parallaxPx={6}
          ringDelayMs={0}
          newPingToolId={newPingId}
        />
        <OrbitRing
          tools={middleTools}
          diameterCss="68vmin"
          radiusCss="34vmin"
          durationSec={90}
          direction="ccw"
          parallaxPx={12}
          ringDelayMs={120}
          newPingToolId={newPingId}
        />
        <OrbitRing
          tools={outerTools}
          diameterCss="92vmin"
          radiusCss="46vmin"
          durationSec={130}
          direction="cw"
          parallaxPx={20}
          ringDelayMs={240}
          newPingToolId={newPingId}
        />
      </div>

      {/* Mobile Orbit (2 rings: 4 and 6 icons, smaller radii) */}
      <div className="pointer-events-none absolute inset-0 z-10 md:hidden">
        <OrbitRing
          tools={innerTools.slice(0, 4)}
          diameterCss="58vmin"
          radiusCss="29vmin"
          durationSec={60}
          direction="cw"
          parallaxPx={0}
          ringDelayMs={0}
          newPingToolId={newPingId}
        />
        <OrbitRing
          tools={middleTools.slice(0, 6)}
          diameterCss="84vmin"
          radiusCss="42vmin"
          durationSec={90}
          direction="ccw"
          parallaxPx={0}
          ringDelayMs={120}
          newPingToolId={newPingId}
        />
      </div>

      {/* Centered Wordmark & CTAs (z-20 always above orbit rings) */}
      <Wordmark />
    </section>
  );
}
