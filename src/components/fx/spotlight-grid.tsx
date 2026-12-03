"use client";

import * as React from "react";
import { useMotionPreferences } from "@/components/providers/motion-provider";
import { cn } from "@/lib/utils";

export interface SpotlightGridProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

/**
 * <SpotlightGrid> + <SpotlightCard>
 * Tracks cursor coordinates across the parent grid using CSS variables (`--grid-x`, `--grid-y`)
 * so every child card illuminates its border & surface simultaneously with zero React re-renders.
 */
export function SpotlightGrid({ className, children, onPointerMove, onPointerLeave, ...rest }: SpotlightGridProps) {
  const { reducedMotion, hasFinePointer } = useMotionPreferences();
  const gridRef = React.useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e);
    if (reducedMotion || !hasFinePointer || !gridRef.current) return;

    const cards = gridRef.current.querySelectorAll<HTMLElement>("[data-spotlight-card]");
    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
      card.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
    });
    gridRef.current.dataset.spotlightActive = "true";
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(e);
    if (gridRef.current) {
      gridRef.current.dataset.spotlightActive = "false";
    }
  };

  return (
    <div
      ref={gridRef}
      data-spotlight-active="false"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn("group/spotgrid relative grid gap-5", className)}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  accentColor?: string;
  children: React.ReactNode;
}

export function SpotlightCard({
  accentColor = "rgba(124, 92, 255, 0.55)",
  className,
  children,
  ...rest
}: SpotlightCardProps) {
  return (
    <div
      data-spotlight-card=""
      style={{ "--spot-accent": accentColor } as React.CSSProperties}
      className={cn(
        "relative overflow-hidden rounded-[20px] border border-[var(--glass-border)] bg-bg-1 p-6 transition-colors duration-300",
        className
      )}
      {...rest}
    >
      {/* Shared border glow ring */}
      <div
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(360px circle at var(--spot-x, -999px) var(--spot-y, -999px), var(--spot-accent), rgba(34,211,238,0.28) 40%, transparent 72%)",
        }}
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-data-[spotlight-active=true]/spotgrid:opacity-20"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
