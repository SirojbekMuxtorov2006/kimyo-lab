import { describe, it, expect } from "vitest";
import { pendulumPeriod, incline, circuit, lens } from "../src/lib/science/physics";
import { photosynthesisRate, transcribe, translate, punnett, complement } from "../src/lib/science/biology";

describe("physics", () => {
  it("pendulum period", () => {
    expect(pendulumPeriod(1, 0.001)).toBeCloseTo(2.006, 3);
    // large swings take longer: factor 1.18034 at 90 degrees
    expect(pendulumPeriod(1, 90) / pendulumPeriod(1, 0.001)).toBeCloseTo(1.18034, 4);
  });
  it("incline", () => {
    expect(incline(30, 0, 2).acceleration).toBeCloseTo(4.905, 3);
    expect(incline(10, 0.5, 2).slides).toBe(false);
  });
  it("circuit", () => {
    expect(circuit(12, 2, 4, "series").current).toBeCloseTo(2);
    const p = circuit(12, 3, 6, "parallel");
    expect([p.total, p.current, p.i1, p.i2]).toEqual([2, 6, 4, 2]);
  });
  it("lens", () => {
    expect(lens(10, 20)).toMatchObject({ kind: "real", image: 20, magnification: -1 });
    expect(lens(10, 5).kind).toBe("virtual");
    expect(lens(10, 10).kind).toBe("none");
  });
});

describe("biology", () => {
  it("photosynthesis limits", () => {
    expect(photosynthesisRate(0, 0.1, 30)).toBe(0);
    expect(photosynthesisRate(100, 0.2, 50)).toBe(0);
    expect(photosynthesisRate(100, 0.2, 30)).toBeGreaterThan(photosynthesisRate(10, 0.2, 30));
  });
  it("dna", () => {
    expect(complement.A).toBe("T");
    expect(transcribe(["T", "A", "C"])).toBe("AUG");
    expect(translate("AUGUUUGGCUAAGGG")).toEqual(["M", "F", "G"]);
  });
  it("punnett", () => {
    expect(punnett("Aa", "Aa")).toMatchObject({ AA: 25, Aa: 50, aa: 25, dominant: 75 });
  });
});
