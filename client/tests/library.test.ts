import { describe, expect, it } from "vitest";
import { parseFormula } from "../src/lib/lab/calculator";
import { balance, library, salt } from "../src/lib/lab/library";

describe("reaction library", () => {
  it("holds at least 300 distinct reactions", () => {
    expect(library.length).toBeGreaterThanOrEqual(300);
    expect(new Set(library.map((r) => r.equation)).size).toBe(library.length);
  });

  it("balances every equation", () => {
    for (const r of library) {
      const total: Record<string, number> = {};
      [...r.reactants, ...r.products].forEach((f, i) => {
        const sign = i < r.reactants.length ? 1 : -1;
        for (const [el, n] of Object.entries(parseFormula(f))) total[el] = (total[el] ?? 0) + sign * n * r.coefficients[i];
      });
      expect(Object.values(total).every((n) => n === 0), r.equation).toBe(true);
    }
  });

  it("writes formulas and coefficients correctly", () => {
    expect(salt("Al", "SO4")).toBe("Al2(SO4)3");
    expect(salt("Ca", "CH3COO")).toBe("(CH3COO)2Ca");
    expect(balance(["Al", "H2SO4"], ["Al2(SO4)3", "H2"])).toEqual([2, 3, 1, 3]);
    expect(balance(["H2"], ["O2"])).toBeNull();
  });
});
