"use client";

import * as React from "react";
import { useMotionPreferences } from "@/components/providers/motion-provider";
import { cn } from "@/lib/utils";

export interface AuroraBackgroundProps extends React.HTMLAttributes<HTMLDivElement> {
  intensity?: "soft" | "vivid";
}

/**
 * <AuroraBackground>
 * Slow-drifting cosmic chemistry aurora (#7C5CFF, #4F7CFF, #22D3EE, #F472B6).
 * Animates only `transform` on GPU-composited layers; static mesh under reduced motion.
 */
export function AuroraBackground({
  intensity = "vivid",
  className,
  children,
  ...rest
}: AuroraBackgroundProps) {
  const { reducedMotion, liteMode } = useMotionPreferences();
  const animate = !reducedMotion && !liteMode;

  return (
    <div className={cn("relative overflow-hidden", className)} {...rest}>
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 overflow-hidden",
          intensity === "vivid" ? "opacity-90" : "opacity-55"
        )}
      >
        <div
          style={animate ? { animation: "fx-aurora-drift 18s ease-in-out infinite" } : undefined}
          className="fx-motion-continuous absolute -left-[12%] -top-[18%] h-[34rem] w-[38rem] rounded-full bg-[radial-gradient(circle,rgba(124,92,255,0.38)_0%,transparent_68%)] blur-[40px]"
        />
        <div
          style={animate ? { animation: "fx-aurora-drift 22s ease-in-out infinite reverse" } : undefined}
          className="fx-motion-continuous absolute -right-[10%] top-[8%] h-[30rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.32)_0%,transparent_68%)] blur-[40px]"
        />
        <div
          style={animate ? { animation: "fx-aurora-drift 26s ease-in-out infinite 2s" } : undefined}
          className="fx-motion-continuous absolute -bottom-[20%] left-[26%] h-[28rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgba(244,114,182,0.24)_0%,transparent_70%)] blur-[40px]"
        />
      </div>
      {children ? <div className="relative z-10">{children}</div> : null}
    </div>
  );
}
