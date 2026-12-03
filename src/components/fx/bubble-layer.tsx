"use client";

import * as React from "react";
import { useMotionPreferences } from "@/components/providers/motion-provider";
import { cn } from "@/lib/utils";

export interface BubbleLayerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Number of gas bubbles on desktop (scaled down in Lite mode) */
  count?: number;
  /** Color theme for gas effervescence */
  tint?: "cyan" | "violet" | "pink" | "gold";
}

const TINT_MAP: Record<NonNullable<BubbleLayerProps["tint"]>, string> = {
  cyan: "border-[#22D3EE]/50 bg-[#22D3EE]/16 shadow-[0_0_12px_rgba(34,211,238,0.35)]",
  violet: "border-[#7C5CFF]/50 bg-[#7C5CFF]/16 shadow-[0_0_12px_rgba(124,92,255,0.35)]",
  pink: "border-[#F472B6]/50 bg-[#F472B6]/16 shadow-[0_0_12px_rgba(244,114,182,0.35)]",
  gold: "border-[#FBBF24]/50 bg-[#FBBF24]/18 shadow-[0_0_12px_rgba(251,191,36,0.35)]",
};

/**
 * <BubbleLayer>
 * Rising chemical gas effervescence (H₂↑ / CO₂↑) from bottom to top.
 * Pauses automatically off-screen and turns off under `prefers-reduced-motion: reduce`.
 */
export function BubbleLayer({
  count = 18,
  tint = "cyan",
  className,
  ...rest
}: BubbleLayerProps) {
  const { reducedMotion, particleMultiplier } = useMotionPreferences();
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [inView, setInView] = React.useState(true);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.01,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const bubbles = React.useMemo(() => {
    const total = Math.max(6, Math.round(count * Math.max(0.35, particleMultiplier)));
    return Array.from({ length: total }, (_, i) => {
      // Deterministic pseudo-random layout to avoid SSR/client hydration mismatch
      const seed = (i * 37 + 13) % 97;
      const left = (seed / 97) * 94 + 3;
      const size = 6 + (i % 5) * 4;
      const duration = 4.2 + (i % 6) * 0.95;
      const delay = (i * 0.43) % 4.5;
      const drift = ((i % 2 === 0 ? 1 : -1) * (8 + (i % 4) * 6)).toFixed(0);
      return { id: i, left, size, duration, delay, drift };
    });
  }, [count, particleMultiplier]);

  if (reducedMotion) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      {...rest}
    >
      {bubbles.map((b) => (
        <span
          key={b.id}
          style={
            {
              left: `${b.left}%`,
              bottom: "-16px",
              width: `${b.size}px`,
              height: `${b.size}px`,
              "--bubble-drift": `${b.drift}px`,
              animation: `fx-bubble-rise ${b.duration}s ease-in infinite ${b.delay}s`,
              animationPlayState: inView ? "running" : "paused",
            } as React.CSSProperties
          }
          className={cn(
            "fx-motion-continuous absolute rounded-full border backdrop-blur-[2px]",
            TINT_MAP[tint]
          )}
        />
      ))}
    </div>
  );
}
