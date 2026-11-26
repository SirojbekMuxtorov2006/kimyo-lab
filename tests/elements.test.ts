import { describe, it, expect } from "vitest";
import { elements, categoryStyles, formatMass } from "../src/data/elements";

const bySymbol = (s: string) => elements.find((e) => e.symbol === s)!;
const superscript: Record<string, string> = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9" };
const coreElectrons: Record<string, number> = { He: 2, Ne: 10, Ar: 18, Kr: 36, Xe: 54, Rn: 86 };

/** Electrons written in a configuration such as "[Ar] 3d¹⁰ 4s¹". */
function countElectrons(config: string) {
  let total = 0;
  for (const part of config.split(" ")) {
    const core = part.match(/^\[(\w+)\]$/);
    if (core) total += coreElectrons[core[1]];
    else total += Number([...part.slice(2)].map((c) => superscript[c]).join(""));
  }
  return total;
}

describe("periodic table data", () => {
  it("contains all 118 elements in order", () => {
    expect(elements).toHaveLength(118);
    elements.forEach((el, i) => expect(el.atomicNumber).toBe(i + 1));
  });

  it("has valid fields for every element", () => {
    for (const el of elements) {
      expect(el.symbol).toMatch(/^[A-Z][a-z]?$/);
      expect(el.atomicMass).toBeGreaterThan(0);
      expect(el.period).toBeGreaterThanOrEqual(1);
      expect(el.period).toBeLessThanOrEqual(7);
      if (el.group === null) expect(el.block, el.symbol).toBe("f");
      else {
        expect(el.group).toBeGreaterThanOrEqual(1);
        expect(el.group).toBeLessThanOrEqual(18);
      }
      expect(el.name.uz && el.name.ru && el.name.en, el.symbol).toBeTruthy();
      expect(categoryStyles[el.category], el.symbol).toBeDefined();
    }
  });

  it("has unique symbols and grid cells", () => {
    expect(new Set(elements.map((e) => e.symbol)).size).toBe(118);
    expect(new Set(elements.map((e) => `${e.grid.row}-${e.grid.column}`)).size).toBe(118);
  });

  it("writes configurations and shells that add up to the atomic number", () => {
    for (const el of elements) {
      expect(countElectrons(el.electronConfiguration), el.symbol).toBe(el.atomicNumber);
      expect(el.shells.reduce((a, b) => a + b, 0), el.symbol).toBe(el.atomicNumber);
    }
  });

  it("matches textbook values", () => {
    expect(bySymbol("K").shells).toEqual([2, 8, 8, 1]);
    expect(bySymbol("Cu").electronConfiguration).toBe("[Ar] 3d¹⁰ 4s¹");
    expect(bySymbol("Cr").electronConfiguration).toBe("[Ar] 3d⁵ 4s¹");
    expect(bySymbol("O").atomicMass).toBe(15.999);
    expect(bySymbol("Fe").category).toBe("transition");
    expect(bySymbol("Cl").category).toBe("halogen");
    expect(bySymbol("Si").category).toBe("metalloid");
    expect(bySymbol("Nd").category).toBe("lanthanide");
    expect(bySymbol("U").category).toBe("actinide");
    expect(bySymbol("Hg").state).toBe("liquid");
    expect(bySymbol("Ne").state).toBe("gas");
    expect(formatMass(bySymbol("Tc"))).toBe("[98]");
    expect(bySymbol("Tc").radioactive).toBe(true);
    expect(bySymbol("Pb").radioactive).toBe(false);
  });
});
