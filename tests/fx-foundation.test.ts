import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  blurIn,
  detectDeviceLiteMode,
  fadeIn,
  fadeUp,
  letterReveal,
  MOTION_DURATION,
  MOTION_EASE,
  reducedFade,
  resolveVariants,
  scaleIn,
  slideMask,
  staggerContainer,
} from "../src/lib/motion";

describe("Prompt 0 — Motion Tokens & DevFx i18n Parity", () => {
  it("exports standardized motion durations, easings, and variants", () => {
    expect(MOTION_DURATION).toEqual({
      fast: 0.18,
      base: 0.35,
      slow: 0.6,
      epic: 1.2,
    });
    expect(MOTION_EASE.out).toEqual([0.22, 1, 0.36, 1]);
    expect(MOTION_EASE.inOut).toEqual([0.65, 0, 0.35, 1]);
    expect(MOTION_EASE.spring).toMatchObject({
      type: "spring",
      stiffness: 260,
      damping: 24,
    });

    for (const v of [fadeUp, fadeIn, scaleIn, blurIn, letterReveal, slideMask]) {
      expect(v).toHaveProperty("hidden");
      expect(v).toHaveProperty("visible");
    }

    const staggered = staggerContainer(0.08, 0.1);
    expect(staggered).toHaveProperty("visible");
  });

  it("resolves variants to opacity-only reducedFade when reducedMotion is true", () => {
    expect(resolveVariants(fadeUp, false)).toBe(fadeUp);
    expect(resolveVariants(fadeUp, true)).toBe(reducedFade);
    expect(typeof detectDeviceLiteMode()).toBe("boolean");
  });

  it("keeps DevFx translation keys aligned across uz, ru, and en", () => {
    const dir = path.join(process.cwd(), "messages");
    const uz = JSON.parse(fs.readFileSync(path.join(dir, "uz.json"), "utf8")).DevFx;
    const ru = JSON.parse(fs.readFileSync(path.join(dir, "ru.json"), "utf8")).DevFx;
    const en = JSON.parse(fs.readFileSync(path.join(dir, "en.json"), "utf8")).DevFx;

    expect(Object.keys(ru).sort()).toEqual(Object.keys(uz).sort());
    expect(Object.keys(en).sort()).toEqual(Object.keys(uz).sort());
  });
});
