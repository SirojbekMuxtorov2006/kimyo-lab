"use client";

import * as React from "react";
import { PauseIcon, PlayIcon } from "lucide-react";
import { useMotionPreferences } from "@/components/providers/motion-provider";
import { cn } from "@/lib/utils";

export interface MarqueeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Speed in seconds for one cycle */
  durationSec?: number;
  reverse?: boolean;
  /** Show accessible WCAG 2.2.2 Pause/Play button */
  showPauseControl?: boolean;
  pauseLabel?: string;
  playLabel?: string;
  children: React.ReactNode;
}

/**
 * <Marquee>
 * Seamless infinite horizontal ticker for chemical element badges or partner logos.
 * Pauses on hover/focus-within and exposes a keyboard-accessible Pause/Play toggle
 * (WCAG 2.2.2 Pause, Stop, Hide).
 */
export function Marquee({
  durationSec = 34,
  reverse = false,
  showPauseControl = false,
  pauseLabel = "Pause ticker",
  playLabel = "Play ticker",
  className,
  children,
  ...rest
}: MarqueeProps) {
  const { reducedMotion } = useMotionPreferences();
  const [paused, setPaused] = React.useState(false);
  const [hovered, setHovered] = React.useState(false);

  const isStopped = reducedMotion || paused || hovered;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className={cn("relative flex items-center gap-3", className)}
      {...rest}
    >
      <div className="mask-fade-x relative flex-1 overflow-hidden py-2">
        <div
          style={
            reducedMotion
              ? undefined
              : {
                  animation: `fx-marquee-scroll ${durationSec}s linear infinite ${reverse ? "reverse" : "normal"}`,
                  animationPlayState: isStopped ? "paused" : "running",
                }
          }
          className={cn(
            "fx-motion-continuous flex w-max items-center gap-3",
            reducedMotion && "flex-wrap justify-center"
          )}
        >
          <div className="flex shrink-0 items-center gap-3">{children}</div>
          {!reducedMotion ? (
            <div aria-hidden="true" className="flex shrink-0 items-center gap-3">
              {children}
            </div>
          ) : null}
        </div>
      </div>

      {showPauseControl && !reducedMotion ? (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? playLabel : pauseLabel}
          title={paused ? playLabel : pauseLabel}
          className="fx-focus-ring fx-glass inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
        >
          {paused ? (
            <PlayIcon className="size-3.5" aria-hidden="true" />
          ) : (
            <PauseIcon className="size-3.5" aria-hidden="true" />
          )}
        </button>
      ) : null}
    </div>
  );
}
