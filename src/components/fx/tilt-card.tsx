"use client";

import * as React from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import { useMotionPreferences } from "@/components/providers/motion-provider";
import { cn } from "@/lib/utils";

export interface TiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Max tilt angle in degrees (default 10) */
  maxTilt?: number;
  /** Radial glow color following the pointer */
  glareColor?: string;
  children: React.ReactNode;
}

/**
 * <TiltCard>
 * 3D perspective tilt (rotateX/Y up to maxTilt°), radial pointer spotlight sheen,
 * and `preserve-3d` support for nested `<TiltLayer depth={...}>` children.
 */
export function TiltCard({
  maxTilt = 10,
  glareColor = "rgba(124, 92, 255, 0.24)",
  className,
  children,
  onPointerMove,
  onPointerLeave,
  ...rest
}: TiltCardProps) {
  const { reducedMotion, hasFinePointer } = useMotionPreferences();
  const cardRef = React.useRef<HTMLDivElement>(null);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);
  const glareOpacity = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 240, damping: 24 });
  const rotateY = useSpring(rawRotateY, { stiffness: 240, damping: 24 });
  const smoothGlare = useSpring(glareOpacity, { stiffness: 220, damping: 28 });

  const glareBg = useMotionTemplate`radial-gradient(320px circle at ${spotX}% ${spotY}%, ${glareColor}, rgba(34, 211, 238, 0.1) 45%, transparent 75%)`;

  const interactive = !reducedMotion && hasFinePointer;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e);
    if (!interactive || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const clampedMax = Math.min(14, Math.max(2, maxTilt));
    rawRotateX.set((0.5 - py) * clampedMax * 2);
    rawRotateY.set((px - 0.5) * clampedMax * 2);
    spotX.set(px * 100);
    spotY.set(py * 100);
    glareOpacity.set(1);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(e);
    rawRotateX.set(0);
    rawRotateY.set(0);
    glareOpacity.set(0);
  };

  return (
    <div className="perspective-1000">
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          interactive
            ? {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
            : undefined
        }
        whileTap={!interactive && !reducedMotion ? { scale: 0.98 } : undefined}
        className={cn(
          "fx-glass relative rounded-[20px] transition-[border-color,box-shadow] duration-300 hover:border-[#7C5CFF]/45",
          className
        )}
        {...(rest as Record<string, unknown>)}
      >
        {/* Pointer radial spotlight */}
        {interactive ? (
          <motion.div
            aria-hidden="true"
            style={{ background: glareBg, opacity: smoothGlare }}
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
          />
        ) : null}

        {children}
      </motion.div>
    </div>
  );
}

export interface TiltLayerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Z-axis elevation in pixels (e.g. 12, 24, 40) */
  depth?: number;
  children: React.ReactNode;
}

export function TiltLayer({ depth = 24, className, style, children, ...rest }: TiltLayerProps) {
  const { reducedMotion, hasFinePointer } = useMotionPreferences();
  const elevated = !reducedMotion && hasFinePointer;

  return (
    <div
      style={
        elevated
          ? {
              ...style,
              transform: `translateZ(${depth}px)`,
              transformStyle: "preserve-3d",
            }
          : style
      }
      className={cn("relative", className)}
      {...rest}
    >
      {children}
    </div>
  );
}
