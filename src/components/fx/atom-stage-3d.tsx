"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { AtomIcon } from "lucide-react";
import { useMotionPreferences } from "@/components/providers/motion-provider";
import { cn } from "@/lib/utils";

const AtomStage3DInner = dynamic(() => import("./atom-stage-3d-inner"), {
  ssr: false,
});

export interface AtomStage3DProps {
  className?: string;
  caption?: string;
}

/**
 * <AtomStage3D>
 * Dynamically loaded (`ssr: false`) R3F + GLSL liquid-plasma shader + Bloom postprocessing stage.
 * Automatically pauses when scrolled out of view (`IntersectionObserver`), disables postprocessing
 * in `liteMode`, and renders a crisp static poster when `prefers-reduced-motion: reduce` is active.
 */
export function AtomStage3D({ className, caption }: AtomStage3DProps) {
  const { reducedMotion, liteMode, dpr, postprocessingEnabled } = useMotionPreferences();
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [inView, setInView] = React.useState(true);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.05,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (reducedMotion) {
    return (
      <div
        ref={containerRef}
        className={cn(
          "fx-glass relative flex h-[320px] flex-col items-center justify-center gap-3 overflow-hidden rounded-[28px] p-6 text-center",
          className
        )}
      >
        <div className="flex size-20 items-center justify-center rounded-full bg-[linear-gradient(135deg,#7C5CFF,#22D3EE)] text-white shadow-glow-md">
          <AtomIcon className="size-10" aria-hidden="true" />
        </div>
        {caption ? <p className="font-mono text-xs text-muted-foreground">{caption}</p> : null}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        "fx-glass relative h-[320px] w-full overflow-hidden rounded-[28px]",
        className
      )}
    >
      <React.Suspense
        fallback={
          <div className="flex h-full w-full items-center justify-center bg-bg-1/60">
            <div className="size-16 rounded-full bg-[linear-gradient(135deg,#7C5CFF,#22D3EE)] opacity-60 blur-md" />
          </div>
        }
      >
        <AtomStage3DInner
          dpr={dpr}
          postprocessingEnabled={postprocessingEnabled}
          liteMode={liteMode}
          paused={!inView}
        />
      </React.Suspense>
      {caption ? (
        <div className="pointer-events-none absolute inset-x-4 bottom-3 flex items-center justify-between text-[11px] font-mono text-muted-foreground">
          <span>{caption}</span>
          <span>{liteMode ? "LITE · DPR 1" : "R3F + GLSL + BLOOM"}</span>
        </div>
      ) : null}
    </div>
  );
}
