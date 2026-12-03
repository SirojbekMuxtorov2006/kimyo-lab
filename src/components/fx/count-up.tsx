"use client";

import * as React from "react";
import { useInView } from "framer-motion";
import { useMotionPreferences } from "@/components/providers/motion-provider";

export interface CountUpProps {
  to: number;
  from?: number;
  durationSec?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  separator?: string;
  className?: string;
}

function formatNumber(val: number, decimals: number, separator: string): string {
  const fixed = val.toFixed(decimals);
  const [intPart, decPart] = fixed.split(".");
  const withSep = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
  return decPart !== undefined ? `${withSep}.${decPart}` : withSep;
}

/**
 * <CountUp>
 * Smoothly counts from `from` (default 0) to `to` once visible in the viewport.
 * Renders final value immediately when `prefers-reduced-motion` is enabled.
 */
export function CountUp({
  to,
  from = 0,
  durationSec = 1.4,
  decimals = 0,
  prefix = "",
  suffix = "",
  separator = " ",
  className,
}: CountUpProps) {
  const { reducedMotion } = useMotionPreferences();
  const ref = React.useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const [displayValue, setDisplayValue] = React.useState<number>(reducedMotion ? to : from);

  React.useEffect(() => {
    if (reducedMotion) {
      setDisplayValue(to);
      return;
    }
    if (!isInView) return;

    let rafId = 0;
    const startTime = performance.now();
    const durationMs = Math.max(200, durationSec * 1000);

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Expo-out easing: 1 - (1 - t)^4
      const eased = 1 - Math.pow(1 - t, 4);
      const current = from + (to - from) * eased;
      setDisplayValue(current);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplayValue(to);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, reducedMotion, from, to, durationSec]);

  const shown = reducedMotion ? to : displayValue;

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatNumber(shown, decimals, separator)}
      {suffix}
    </span>
  );
}
