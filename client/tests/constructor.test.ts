import { describe, expect, it } from "vitest";
import { combineIons, findReaction, ITEMS, SYNTHESES, yields } from "../src/lib/lab/constructor";

/** Atom counts of a formula such as Ca(OH)₂. */
function atoms(formula: string) {
  const text = formula.normalize("NFKC");
  const stack: Record<string, number>[] = [{}];
  for (const [, element, count, open, close, times] of text.matchAll(/([A-Z][a-z]?)(\d*)|(\()|(\))(\d*)/g)) {
    const top = stack[stack.length - 1];
    if (element) top[element] = (top[element] ?? 0) + Number(count || 1);
    else if (open) stack.push({});
    else if (close !== undefined) {
      const group = stack.pop()!;
      const parent = stack[stack.length - 1];
      for (const [el, n] of Object.entries(group)) parent[el] = (parent[el] ?? 0) + n * Number(times || 1);
    }
  }
  return stack[0];
}

const total = (terms: [string, number][]) => {
  const sum: Record<string, number> = {};
  for (const [formula, coef] of terms) for (const [el, n] of Object.entries(atoms(formula))) sum[el] = (sum[el] ?? 0) + n * coef;
  return sum;
};

describe("reaction constructor", () => {
  it("has balanced equations for every synthesis", () => {
    for (const r of SYNTHESES) {
      const formula = (id: string) => ITEMS.find((i) => i.id === id)!.formula;
      expect(total(r.products.map((x) => [x.formula, x.coef])), r.equation).toEqual(total([[formula(r.a), r.aCoef], [formula(r.b), r.bCoef]]));
    }
  });

  it("finds a reaction in either order", () => {
    expect(findReaction("O2", "H2")?.equation).toBe("2H₂ + O₂ → 2H₂O");
    expect(findReaction("CuSO4", "NaOH")?.equation).toContain("Cu(OH)₂");
    expect(findReaction("N2", "O2")).toBeNull();
  });

  it("limits the yield by the reactant that runs out", () => {
    const run = yields(findReaction("H2", "O2")!, "H2", 1, 1);
    expect(run.products[0].mol).toBeCloseTo(1);
    expect(run.excess).toEqual([{ id: "O2", mol: 0.5 }]);
  });

  it("builds neutral formulas from ions", () => {
    expect(combineIons("Al", "SO4").formula).toBe("Al₂(SO₄)₃");
    expect(combineIons("Ca", "OH").formula).toBe("Ca(OH)₂");
    expect(combineIons("Na", "Cl").formula).toBe("NaCl");
    expect(combineIons("NH4", "SO4").formula).toBe("(NH₄)₂SO₄");
    expect(combineIons("H", "OH").formula).toBe("H₂O");
    expect(combineIons("Ba", "SO4").equation).toBe("Ba²⁺ + SO₄²⁻ → BaSO₄↓");
  });
});
