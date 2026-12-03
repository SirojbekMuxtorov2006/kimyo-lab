"use client";

import * as React from "react";
import { useMotionPreferences } from "@/components/providers/motion-provider";
import { cn } from "@/lib/utils";

export interface ScrollProgressProps {
  className?: string;
}

/**
 * <ScrollProgress>
 * Thin top cosmic-gradient scroll indicator.
 * Uses native CSS Scroll-Driven Animations (`animation-timeline: scroll(root block)`)
 * when supported, with a compositor-only `scaleX` JS fallback for older browsers.
 */
export function ScrollProgress({ className }: ScrollProgressProps) {
  const { reducedMotion } = useMotionPreferences();
  const barRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (reducedMotion) return;
    if (typeof CSS !== "undefined" && CSS.supports("animation-timeline", "scroll()")) {
      return;
    }

    const update = () => {
      if (!barRef.current) return;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      barRef.current.style.transform = `scaleX(${ratio})`;
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [reducedMotion]);

  if (reducedMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none fixed inset-x-0 top-0 z-[95] h-[3px] bg-transparent", className)}
    >
      <div
        ref={barRef}
        className="fx-scroll-progress-native h-full w-full origin-left bg-[linear-gradient(90deg,#7C5CFF_0%,#4F7CFF_45%,#22D3EE_80%,#F472B6_100%)] shadow-[0_0_14px_rgba(34,211,238,0.65)]"
      />
    </div>
  );
}
