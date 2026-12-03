import type { Transition, Variants } from "framer-motion";

/**
 * KimyoLab Master Motion Tokens (Prompt 0)
 * Compositor-friendly (transform & opacity) variants and timing constants.
 */
export const MOTION_DURATION = {
  fast: 0.18,
  base: 0.35,
  slow: 0.6,
  epic: 1.2,
} as const;

export const MOTION_EASE = {
  out: [0.22, 1, 0.36, 1] as const,
  inOut: [0.65, 0, 0.35, 1] as const,
  spring: {
    type: "spring",
    stiffness: 260,
    damping: 24,
  } satisfies Transition,
  gentleSpring: {
    type: "spring",
    stiffness: 180,
    damping: 22,
  } satisfies Transition,
} as const;

export const reducedFade: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: MOTION_DURATION.fast, ease: "linear" },
  },
  exit: {
    opacity: 0,
    transition: { duration: MOTION_DURATION.fast, ease: "linear" },
  },
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: MOTION_DURATION.slow, ease: MOTION_EASE.out },
  },
  exit: {
    opacity: 0,
    y: -12,
    transition: { duration: MOTION_DURATION.fast, ease: MOTION_EASE.inOut },
  },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: MOTION_DURATION.base, ease: MOTION_EASE.out },
  },
  exit: {
    opacity: 0,
    transition: { duration: MOTION_DURATION.fast, ease: MOTION_EASE.inOut },
  },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: MOTION_DURATION.base, ease: MOTION_EASE.out },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    transition: { duration: MOTION_DURATION.fast, ease: MOTION_EASE.inOut },
  },
};

export const blurIn: Variants = {
  hidden: { opacity: 0, y: 14, filter: "blur(10px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: MOTION_DURATION.slow, ease: MOTION_EASE.out },
  },
  exit: {
    opacity: 0,
    filter: "blur(6px)",
    transition: { duration: MOTION_DURATION.fast, ease: MOTION_EASE.inOut },
  },
};

export function staggerContainer(stagger = 0.06, delayChildren = 0): Variants {
  return {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: stagger,
        delayChildren,
      },
    },
  };
}

export const letterReveal: Variants = {
  hidden: { y: "110%", opacity: 0 },
  visible: {
    y: "0%",
    opacity: 1,
    transition: { duration: MOTION_DURATION.slow, ease: MOTION_EASE.out },
  },
};

export const slideMask: Variants = {
  hidden: { clipPath: "inset(100% 0% 0% 0%)", opacity: 0.2 },
  visible: {
    clipPath: "inset(0% 0% 0% 0%)",
    opacity: 1,
    transition: { duration: MOTION_DURATION.epic, ease: MOTION_EASE.inOut },
  },
};

/**
 * Returns simple opacity-only `reducedFade` whenever `reducedMotion` is active.
 */
export function resolveVariants(variants: Variants, reducedMotion: boolean): Variants {
  return reducedMotion ? reducedFade : variants;
}

/**
 * Detects constrained mobile / low-power hardware so 3D & particle scenes
 * automatically switch to "Lite" mode (DPR 1, 3x fewer particles, no postprocessing).
 */
export function detectDeviceLiteMode(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const coarsePointer = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
  return cores <= 4 || memory <= 4 || coarsePointer;
}
