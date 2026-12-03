"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useMotionPreferences } from "@/components/providers/motion-provider";

/**
 * <CustomCursor>
 * Desktop-only (`pointer: fine`) precision dot + spring-lagged neon ring.
 * Expands over links/buttons and displays "Ochish" (or custom `data-cursor-label`).
 * Uses direct `translate3d` RAF updates to avoid React state re-renders on mousemove.
 */
export function CustomCursor() {
  const { reducedMotion, liteMode, hasFinePointer } = useMotionPreferences();
  const t = useTranslations("HeaderV2");
  const dotRef = React.useRef<HTMLDivElement>(null);
  const ringRef = React.useRef<HTMLDivElement>(null);
  const [hoveredLabel, setHoveredLabel] = React.useState<string | null>(null);
  const [isInteractive, setIsInteractive] = React.useState(false);

  const defaultLabel = React.useMemo(() => {
    try {
      return t("openAction").replace(/\s*→$/, "");
    } catch {
      return "Ochish";
    }
  }, [t]);

  const enabled = hasFinePointer && !reducedMotion && !liteMode;

  React.useEffect(() => {
    if (!enabled) return;

    const target = { x: -120, y: -120 };
    const ring = { x: -120, y: -120 };
    let visible = false;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!visible) {
        ring.x = e.clientX;
        ring.y = e.clientY;
        visible = true;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) translate(-50%, -50%)`;
        dotRef.current.style.opacity = "1";
      }

      const el = (e.target as HTMLElement | null)?.closest?.(
        "a, button, [role='button'], [data-cursor]"
      ) as HTMLElement | null;

      if (el) {
        setIsInteractive(true);
        const custom = el.getAttribute("data-cursor-label");
        if (custom) {
          setHoveredLabel(custom);
        } else if (el.tagName === "A" || el.hasAttribute("data-cursor")) {
          setHoveredLabel(defaultLabel);
        } else {
          setHoveredLabel(null);
        }
      } else {
        setIsInteractive(false);
        setHoveredLabel(null);
      }
    };

    const onPointerLeaveWindow = () => {
      visible = false;
      if (dotRef.current) dotRef.current.style.opacity = "0";
      if (ringRef.current) ringRef.current.style.opacity = "0";
    };

    const loop = () => {
      ring.x += (target.x - ring.x) * 0.18;
      ring.y += (target.y - ring.y) * 0.18;
      if (ringRef.current && visible) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%)`;
        ringRef.current.style.opacity = "1";
      }
      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeaveWindow);
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeaveWindow);
    };
  }, [enabled, defaultLabel]);

  if (!enabled) {
    return null;
  }

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9998] hidden md:block">
      {/* Center precision dot */}
      <div
        ref={dotRef}
        style={{ opacity: 0 }}
        className="fixed left-0 top-0 size-2 rounded-full bg-[#22D3EE] shadow-[0_0_12px_#22D3EE] transition-opacity duration-150"
      />

      {/* Spring-lagging neon halo */}
      <div
        ref={ringRef}
        style={{ opacity: 0 }}
        className={
          isInteractive
            ? "fixed left-0 top-0 flex h-12 min-w-12 items-center justify-center rounded-full border border-[#22D3EE]/70 bg-[#0D1026]/80 px-3 text-[10px] font-bold tracking-wider text-white uppercase shadow-glow-sm backdrop-blur-md transition-[width,height,background-color,border-color] duration-200"
            : "fixed left-0 top-0 size-8 rounded-full border border-[#7C5CFF]/60 bg-[#7C5CFF]/5 transition-[width,height,background-color,border-color] duration-200"
        }
      >
        {hoveredLabel ? <span className="whitespace-nowrap">{hoveredLabel}</span> : null}
      </div>
    </div>
  );
}
