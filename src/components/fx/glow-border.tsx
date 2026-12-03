"use client";

import * as React from "react";
import { useMotionPreferences } from "@/components/providers/motion-provider";
import { cn } from "@/lib/utils";

export interface GlowBorderProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Whether the conic beam stays always visible or lights up on hover */
  mode?: "hover" | "always";
  /** Inner card border radius class (default rounded-[20px]) */
  radiusClassName?: string;
  /** Speed in seconds for one full rotation */
  durationSec?: number;
  children: React.ReactNode;
}

/**
 * <GlowBorder>
 * Rotating conic-gradient neon beam along the card perimeter.
 * Respects `prefers-reduced-motion` by showing a static luminous hairline instead of spinning.
 */
export function GlowBorder({
  mode = "hover",
  radiusClassName = "rounded-[20px]",
  durationSec = 4.5,
  className,
  children,
  ...rest
}: GlowBorderProps) {
  const { reducedMotion } = useMotionPreferences();

  return (
    <div
      className={cn("group/glow relative p-px", radiusClassName, className)}
      {...rest}
    >
      {/* Conic neon border layer */}
      <div
        aria-hidden="true"
        style={
          reducedMotion
            ? {
                background:
                  "linear-gradient(135deg, rgba(124,92,255,0.65), rgba(79,124,255,0.45), rgba(34,211,238,0.65))",
              }
            : {
                background:
                  "conic-gradient(from var(--glow-angle), transparent 15%, #7C5CFF 38%, #4F7CFF 52%, #22D3EE 68%, #F472B6 82%, transparent 95%)",
                animation: `fx-glow-spin ${durationSec}s linear infinite`,
              }
        }
        className={cn(
          "fx-motion-continuous pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300",
          mode === "always"
            ? "opacity-95"
            : "opacity-0 group-hover/glow:opacity-100 group-focus-within/glow:opacity-100"
        )}
      />

      {/* Soft outer bloom */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -inset-1 -z-10 rounded-[inherit] bg-[linear-gradient(135deg,rgba(124,92,255,0.3),rgba(34,211,238,0.28))] blur-lg transition-opacity duration-300",
          mode === "always"
            ? "opacity-65"
            : "opacity-0 group-hover/glow:opacity-75 group-focus-within/glow:opacity-75"
        )}
      />

      {/* Inner card content */}
      <div className={cn("relative h-full w-full bg-bg-1", radiusClassName)}>
        {children}
      </div>
    </div>
  );
}
