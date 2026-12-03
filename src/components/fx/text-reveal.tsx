"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { letterReveal, MOTION_DURATION, MOTION_EASE, staggerContainer } from "@/lib/motion";
import { useMotionPreferences } from "@/components/providers/motion-provider";
import { cn } from "@/lib/utils";

export interface TextRevealProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  mode?: "words" | "chars";
  trigger?: "inView" | "mount";
  stagger?: number;
  delay?: number;
  className?: string;
  gradientWords?: string[];
}

/**
 * <TextReveal>
 * Masked word-by-word or character-by-character reveal with screen-reader friendly full label.
 * Degrades to clean opacity fade when `prefers-reduced-motion: reduce` is active.
 */
export function TextReveal({
  text,
  as: Tag = "div",
  mode = "words",
  trigger = "inView",
  stagger = 0.055,
  delay = 0,
  className,
  gradientWords = [],
}: TextRevealProps) {
  const { reducedMotion } = useMotionPreferences();
  const MotionTag = motion[Tag];

  if (reducedMotion) {
    return (
      <MotionTag
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: MOTION_DURATION.base, delay }}
        className={className}
      >
        {text}
      </MotionTag>
    );
  }

  const tokens = mode === "chars" ? Array.from(text) : text.split(" ");
  const normalizedHighlights = new Set(gradientWords.map((w) => w.toLowerCase()));

  return (
    <MotionTag
      aria-label={text}
      variants={staggerContainer(stagger, delay)}
      initial="hidden"
      animate={trigger === "mount" ? "visible" : undefined}
      whileInView={trigger === "inView" ? "visible" : undefined}
      viewport={{ once: true, amount: 0.35 }}
      className={cn("inline-block", className)}
    >
      {tokens.map((token, idx) => {
        const isSpace = token === " ";
        const clean = token.replace(/[.,!?;:]/g, "").toLowerCase();
        const isGradient = normalizedHighlights.has(clean);

        return (
          <span
            key={`${token}-${idx}`}
            aria-hidden="true"
            className="inline-block overflow-hidden align-bottom"
          >
            <motion.span
              variants={{
                hidden: letterReveal.hidden,
                visible: {
                  y: "0%",
                  opacity: 1,
                  transition: { duration: MOTION_DURATION.slow, ease: MOTION_EASE.out },
                },
              }}
              className={cn(
                "inline-block",
                isGradient &&
                  "bg-[linear-gradient(135deg,#7C5CFF_0%,#4F7CFF_48%,#22D3EE_100%)] bg-clip-text text-transparent"
              )}
            >
              {isSpace ? "\u00A0" : token}
              {mode === "words" && idx < tokens.length - 1 ? "\u00A0" : ""}
            </motion.span>
          </span>
        );
      })}
    </MotionTag>
  );
}
