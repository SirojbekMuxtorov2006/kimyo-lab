/** Light-microscope optics for the free biology bench. Sizes are in micrometres. */
export const EYEPIECE = 10;
/** Field number of the eyepiece, millimetres. */
export const FIELD_NUMBER = 18;
export const OBJECTIVES = [4, 10, 40, 100] as const;
export type Objective = (typeof OBJECTIVES)[number];

export const totalMagnification = (objective: Objective) => EYEPIECE * objective;
export const fieldDiameter = (objective: Objective) => (FIELD_NUMBER / objective) * 1000;

/**
 * Blur in pixels. The stronger the objective, the thinner the layer that is sharp;
 * the 100x lens also needs a drop of immersion oil.
 */
export function blurPixels(focus: number, sharpAt: number, objective: Objective, oil: boolean) {
  const off = Math.max(0, Math.abs(focus - sharpAt) - (objective >= 40 ? 0.5 : 2));
  const depth = { 4: 0.08, 10: 0.18, 40: 0.45, 100: 0.7 }[objective];
  return Math.min(14, off * depth + (objective === 100 && !oil ? 5 : 0));
}
