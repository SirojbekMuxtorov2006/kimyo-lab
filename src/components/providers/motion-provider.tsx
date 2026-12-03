"use client";

import * as React from "react";
import { MotionConfig } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { detectDeviceLiteMode } from "@/lib/motion";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export interface MotionPreferencesContextValue {
  /** Effective reduced-motion flag (OS media query OR user override) */
  reducedMotion: boolean;
  /** Effective Lite mode flag (low-end hardware/mobile OR user override) */
  liteMode: boolean;
  /** Desktop fine pointer check for cursor/magnetic/tilt interactions */
  hasFinePointer: boolean;
  /** Recommended R3F Canvas DPR */
  dpr: 1 | [number, number];
  /** Particle count multiplier: 0 (reduced), 0.33 (lite), 1 (full) */
  particleMultiplier: number;
  /** Whether R3F Bloom/ChromaticAberration should mount */
  postprocessingEnabled: boolean;
  /** Optional runtime overrides (used in /dev/fx and accessibility controls) */
  manualReducedMotion: boolean | null;
  manualLiteMode: boolean | null;
  setManualReducedMotion: (val: boolean | null) => void;
  setManualLiteMode: (val: boolean | null) => void;
}

const MotionPreferencesContext = React.createContext<MotionPreferencesContextValue>({
  reducedMotion: false,
  liteMode: false,
  hasFinePointer: true,
  dpr: [1, 1.75],
  particleMultiplier: 1,
  postprocessingEnabled: true,
  manualReducedMotion: null,
  manualLiteMode: null,
  setManualReducedMotion: () => {},
  setManualLiteMode: () => {},
});

export function useMotionPreferences() {
  return React.useContext(MotionPreferencesContext);
}

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [osReducedMotion, setOsReducedMotion] = React.useState(false);
  const [autoLiteMode, setAutoLiteMode] = React.useState(false);
  const [hasFinePointer, setHasFinePointer] = React.useState(false);
  const [manualReducedMotion, setManualReducedMotion] = React.useState<boolean | null>(null);
  const [manualLiteMode, setManualLiteMode] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    const rmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointerQuery = window.matchMedia("(pointer: fine)");

    const syncMedia = () => {
      setOsReducedMotion(rmQuery.matches);
      setHasFinePointer(pointerQuery.matches);
      setAutoLiteMode(detectDeviceLiteMode());
    };

    syncMedia();
    rmQuery.addEventListener("change", syncMedia);
    pointerQuery.addEventListener("change", syncMedia);
    return () => {
      rmQuery.removeEventListener("change", syncMedia);
      pointerQuery.removeEventListener("change", syncMedia);
    };
  }, []);

  const reducedMotion = manualReducedMotion ?? osReducedMotion;
  const liteMode = reducedMotion ? true : (manualLiteMode ?? autoLiteMode);

  React.useEffect(() => {
    document.documentElement.dataset.reducedMotion = reducedMotion ? "true" : "false";
    document.documentElement.dataset.liteMode = liteMode ? "true" : "false";
  }, [reducedMotion, liteMode]);

  // Lenis smooth scrolling synchronized with GSAP ScrollTrigger ticker
  React.useEffect(() => {
    if (reducedMotion || liteMode || !hasFinePointer) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
    };
  }, [reducedMotion, liteMode, hasFinePointer]);

  const value = React.useMemo<MotionPreferencesContextValue>(
    () => ({
      reducedMotion,
      liteMode,
      hasFinePointer,
      dpr: liteMode || reducedMotion ? 1 : [1, 1.75],
      particleMultiplier: reducedMotion ? 0 : liteMode ? 0.34 : 1,
      postprocessingEnabled: !reducedMotion && !liteMode,
      manualReducedMotion,
      manualLiteMode,
      setManualReducedMotion,
      setManualLiteMode,
    }),
    [reducedMotion, liteMode, hasFinePointer, manualReducedMotion, manualLiteMode]
  );

  return (
    <MotionPreferencesContext.Provider value={value}>
      <MotionConfig reducedMotion={reducedMotion ? "always" : "never"}>
        {children}
      </MotionConfig>
    </MotionPreferencesContext.Provider>
  );
}
