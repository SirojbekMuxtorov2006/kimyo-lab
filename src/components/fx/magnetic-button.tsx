"use client";

import * as React from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useMotionPreferences } from "@/components/providers/motion-provider";
import { cn } from "@/lib/utils";

interface SplashBubble {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
  color: string;
}

const BUBBLE_COLORS = ["#22D3EE", "#7C5CFF", "#F472B6", "#FBBF24", "#34D399"];

export interface MagneticButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onAnimationStart" | "onDrag" | "onDragEnd" | "onDragStart"> {
  strength?: number;
  variant?: "brand" | "glass" | "gold" | "pink";
  cursorLabel?: string;
  children: React.ReactNode;
}

/**
 * <MagneticButton>
 * Pulls 8–12px toward cursor on pointer approach, shines with a cosmic gradient on hover,
 * and emits effervescent reaction bubbles on press.
 */
export const MagneticButton = React.forwardRef<HTMLButtonElement, MagneticButtonProps>(
  function MagneticButton(
    {
      strength = 10,
      variant = "brand",
      cursorLabel,
      className,
      onClick,
      onPointerMove,
      onPointerLeave,
      children,
      disabled,
      ...rest
    },
    forwardedRef
  ) {
    const { reducedMotion, hasFinePointer } = useMotionPreferences();
    const innerRef = React.useRef<HTMLButtonElement | null>(null);
    const [splashes, setSplashes] = React.useState<SplashBubble[]>([]);

    const rawX = useMotionValue(0);
    const rawY = useMotionValue(0);
    const x = useSpring(rawX, { stiffness: 260, damping: 20, mass: 0.5 });
    const y = useSpring(rawY, { stiffness: 260, damping: 20, mass: 0.5 });

    const setRefs = React.useCallback(
      (node: HTMLButtonElement | null) => {
        innerRef.current = node;
        if (typeof forwardedRef === "function") {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [forwardedRef]
    );

    const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
      onPointerMove?.(e);
      if (disabled || reducedMotion || !hasFinePointer || !innerRef.current) return;
      const rect = innerRef.current.getBoundingClientRect();
      const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      const maxPull = Math.min(12, Math.max(8, strength));
      rawX.set(Math.max(-maxPull, Math.min(maxPull, relX * maxPull)));
      rawY.set(Math.max(-maxPull, Math.min(maxPull, relY * maxPull)));
    };

    const handlePointerLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
      onPointerLeave?.(e);
      rawX.set(0);
      rawY.set(0);
    };

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (disabled || reducedMotion || !innerRef.current) return;

      const rect = innerRef.current.getBoundingClientRect();
      const originX = e.clientX ? e.clientX - rect.left : rect.width / 2;
      const originY = e.clientY ? e.clientY - rect.top : rect.height / 2;
      const batchId = Date.now();

      const burst: SplashBubble[] = Array.from({ length: 7 }, (_, idx) => {
        const angle = (Math.PI * 2 * idx) / 7 + (idx % 2) * 0.25;
        const dist = 22 + (idx % 3) * 12;
        return {
          id: batchId + idx,
          x: originX,
          y: originY,
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist - 10,
          size: 5 + (idx % 3) * 3,
          color: BUBBLE_COLORS[idx % BUBBLE_COLORS.length],
        };
      });

      setSplashes((prev) => [...prev.slice(-14), ...burst]);
      window.setTimeout(() => {
        setSplashes((prev) => prev.filter((b) => b.id < batchId || b.id >= batchId + 7));
      }, 620);
    };

    const variantStyles: Record<NonNullable<MagneticButtonProps["variant"]>, string> = {
      brand:
        "bg-[linear-gradient(135deg,#7C5CFF_0%,#4F7CFF_50%,#22D3EE_100%)] bg-[length:180%_180%] bg-left hover:bg-right text-white shadow-glow-sm hover:shadow-glow-md",
      glass:
        "fx-glass text-foreground hover:border-[#7C5CFF]/55 hover:shadow-glow-sm",
      gold:
        "bg-[linear-gradient(135deg,#FBBF24_0%,#F59E0B_100%)] text-slate-950 shadow-[0_0_26px_-6px_rgba(251,191,36,0.55)] hover:shadow-[0_0_38px_-4px_rgba(251,191,36,0.75)]",
      pink:
        "bg-[linear-gradient(135deg,#7C5CFF_0%,#F472B6_100%)] text-white shadow-[0_0_28px_-6px_rgba(244,114,182,0.55)] hover:shadow-[0_0_40px_-4px_rgba(244,114,182,0.75)]",
    };

    return (
      <motion.button
        ref={setRefs}
        type="button"
        disabled={disabled}
        data-cursor="magnetic"
        data-cursor-label={cursorLabel}
        style={reducedMotion ? undefined : { x, y }}
        whileTap={disabled || reducedMotion ? undefined : { scale: 0.97 }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
        className={cn(
          "fx-focus-ring group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-3 text-sm font-bold tracking-tight transition-[background-position,box-shadow,border-color,color] duration-300 select-none disabled:pointer-events-none disabled:opacity-50",
          variantStyles[variant],
          className
        )}
        {...rest}
      >
        {/* Specular top rim highlight */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-white/55 to-transparent opacity-75"
        />

        {/* Content */}
        <span className="relative z-10 inline-flex items-center gap-2">{children}</span>

        {/* Effervescent splash bubbles */}
        {splashes.map((b) => (
          <motion.span
            key={b.id}
            aria-hidden="true"
            initial={{ opacity: 0.95, x: 0, y: 0, scale: 0.4 }}
            animate={{ opacity: 0, x: b.dx, y: b.dy, scale: 1.35 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            style={{
              left: b.x,
              top: b.y,
              width: b.size,
              height: b.size,
              backgroundColor: b.color,
            }}
            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_0_10px_currentColor]"
          />
        ))}
      </motion.button>
    );
  }
);
