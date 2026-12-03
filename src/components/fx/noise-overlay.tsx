import * as React from "react";
import { cn } from "@/lib/utils";

export interface NoiseOverlayProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Grain opacity (default 0.035 -> 3.5%) */
  opacity?: number;
}

const NOISE_SVG_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/**
 * <NoiseOverlay>
 * Subtle 3–4% fractal film grain texture for tactile scientific depth.
 */
export function NoiseOverlay({ opacity = 0.035, className, style, ...rest }: NoiseOverlayProps) {
  return (
    <div
      aria-hidden="true"
      style={{
        opacity,
        backgroundImage: NOISE_SVG_DATA_URI,
        backgroundRepeat: "repeat",
        backgroundSize: "160px 160px",
        ...style,
      }}
      className={cn("pointer-events-none absolute inset-0 z-[1] mix-blend-overlay", className)}
      {...rest}
    />
  );
}
