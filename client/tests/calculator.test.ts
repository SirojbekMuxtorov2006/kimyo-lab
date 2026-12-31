import { describe, expect, it } from "vitest";
import {
  ANIONS,
  CATIONS,
  SOLUBILITY_MATRIX,
  balanceEquation,
  calculateMolarMass,
  parseFormula,
} from "../src/lib/lab/calculator";

describe("chemical calculators & equation balancer", () => {
  it("parses simple, parenthesized, and hydrate formulas accurately", () => {
    expect(parseFormula("H2SO4")).toEqual({ H: 2, S: 1, O: 4 });
    expect(parseFormula("Ca(OH)2")).toEqual({ Ca: 1, O: 2, H: 2 });
    expect(parseFormula("CuSO4*5H2O")).toEqual({ Cu: 1, S: 1, O: 9, H: 10 });
  });

  it("calculates molar mass and elemental mass percentages", () => {
    const h2so4 = calculateMolarMass("H2SO4");
    expect(h2so4).not.toBeNull();
    expect(h2so4!.totalMass).toBeCloseTo(98.072, 1);
    const totalPct = h2so4!.elements.reduce((acc, el) => acc + el.percentage, 0);
    expect(totalPct).toBeCloseTo(100, 1);
  });

  it("balances chemical equations and identifies reaction types", () => {
    const res1 = balanceEquation("Al + H2SO4 -> Al2(SO4)3 + H2");
    expect("error" in res1).toBe(false);
    if (!("error" in res1)) {
      expect(res1.balancedEquation).toBe("2Al + 3H2SO4 → Al2(SO4)3 + 3H2");
      expect(res1.type).toBe("O‘rin olish reaksiyasi");
    }

    const res2 = balanceEquation("H2 + O2 -> H2O");
    expect("error" in res2).toBe(false);
    if (!("error" in res2)) {
      expect(res2.balancedEquation).toBe("2H2 + O2 → 2H2O");
      expect(res2.type).toBe("Birikish reaksiyasi");
    }
  });

  it("covers all cation-anion pairs in the solubility matrix", () => {
    for (const c of CATIONS) {
      expect(SOLUBILITY_MATRIX[c.id], c.id).toBeDefined();
      for (const a of ANIONS) {
        expect(SOLUBILITY_MATRIX[c.id][a.id], `${c.id}-${a.id}`).toBeDefined();
      }
    }
  });
});
