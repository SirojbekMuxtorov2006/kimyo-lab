"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion";
import { useMotionPreferences } from "@/components/providers/motion-provider";
import { cn } from "@/lib/utils";

export interface PageTransitionProps {
  /** Key that triggers liquid fill transition when changed (e.g. pathname or demo step) */
  transitionKey?: string | number;
  className?: string;
  children: React.ReactNode;
}

/**
 * <PageTransition>
 * Liquid reagent wave clip-path reveal between route or state transitions.
 * Falls back to a gentle opacity fade when `prefers-reduced-motion: reduce` is active.
 */
export function PageTransition({
  transitionKey = "default",
  className,
  children,
}: PageTransitionProps) {
  const { reducedMotion } = useMotionPreferences();

  if (reducedMotion) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={transitionKey}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: MOTION_DURATION.fast }}
          className={className}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div key={transitionKey} className={cn("relative", className)}>
        {/* Liquid reagent curtain sweep */}
        <motion.div
          aria-hidden="true"
          initial={{ clipPath: "circle(0% at 50% 100%)", opacity: 0.9 }}
          animate={{
            clipPath: [
              "circle(0% at 50% 100%)",
              "circle(135% at 50% 80%)",
              "circle(0% at 50% 0%)",
            ],
            opacity: [0.85, 0.45, 0],
          }}
          transition={{ duration: 0.85, ease: MOTION_EASE.inOut }}
          className="pointer-events-none fixed inset-0 z-[90] bg-[linear-gradient(135deg,rgba(124,92,255,0.45)_0%,rgba(79,124,255,0.35)_50%,rgba(34,211,238,0.45)_100%)] backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: MOTION_DURATION.base, ease: MOTION_EASE.out }}
        >
          {children}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
