import { describe, expect, it } from "vitest";
import { blurPixels, fieldDiameter, totalMagnification } from "@/lib/science/microscope";

describe("microscope", () => {
  it("multiplies the eyepiece by the objective", () => {
    expect(totalMagnification(40)).toBe(400);
  });
  it("narrows the field as the magnification grows", () => {
    expect(fieldDiameter(4)).toBe(4500);
    expect(fieldDiameter(100)).toBe(180);
  });
  it("is sharp only near the right focus, more strictly at high power", () => {
    expect(blurPixels(50, 50, 40, false)).toBe(0);
    expect(blurPixels(60, 50, 40, false)).toBeGreaterThan(blurPixels(60, 50, 4, false));
  });
  it("needs oil for the 100x objective", () => {
    expect(blurPixels(50, 50, 100, false)).toBeGreaterThan(0);
    expect(blurPixels(50, 50, 100, true)).toBe(0);
  });
});
