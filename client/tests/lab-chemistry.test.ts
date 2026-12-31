import { describe, expect, it } from "vitest";
import { estimatePh, isBasic, reactions, runReactions, scenarioSteps, scenarios, shelf, substances, vesselInfo } from "../src/lib/lab/chemistry";
import { posterCells } from "../src/lib/lab/periodic";

describe("lab reaction engine", () => {
  it("references only known substances", () => {
    for (const r of reactions) {
      for (const id of [...r.reactants, ...r.products]) expect(substances[id], `${r.id}: ${id}`).toBeDefined();
    }
  });

  it("neutralizes acid with base", () => {
    const run = runReactions(["NaOH", "Phph", "HCl"], false);
    expect(run.performed.map((r) => r.id)).toEqual(["neutralization-hcl"]);
    expect(isBasic(run.contents)).toBe(false);
  });

  it("releases gas from marble and HCl", () => {
    const run = runReactions(["CaCO3", "HCl"], false);
    expect(run.contents).toEqual(["CaCl2", "H2O"]);
  });

  it("needs heat to decompose copper(II) hydroxide", () => {
    expect(runReactions(["CuSO4", "NaOH"], false).contents).toContain("CuOH2");
    const heated = runReactions(["CuSO4", "NaOH"], true);
    expect(heated.performed.map((r) => r.id)).toEqual(["copper-hydroxide", "copper-oxide"]);
    expect(heated.contents).toContain("CuO");
  });

  it("prefers the acid reaction over heating marble", () => {
    expect(runReactions(["CaCO3", "HCl"], true).performed[0].id).toBe("carbonate-marble");
  });

  it("reports no reaction for spectator ions", () => {
    expect(runReactions(["NaCl", "NaOH"], false).performed).toHaveLength(0);
  });
});

describe("periodic poster layout", () => {
  const at = (symbol: string) => {
    const cell = posterCells.find((c) => c.symbol === symbol)!;
    return [cell.row, cell.column];
  };

  it("places all 118 elements in distinct cells", () => {
    expect(posterCells).toHaveLength(118);
    expect(new Set(posterCells.map((c) => `${c.row}-${c.column}`)).size).toBe(118);
  });

  it("uses the standard table shape", () => {
    expect(at("He")).toEqual([1, 18]);
    expect(at("B")).toEqual([2, 13]);
    expect(at("La")).toEqual([6, 3]);
    expect(at("Ce")).toEqual([9, 4]);
    expect(at("Lu")).toEqual([9, 17]);
    expect(at("Hf")).toEqual([6, 4]);
    expect(at("Lr")).toEqual([10, 17]);
    expect(at("Og")).toEqual([7, 18]);
  });
});

describe("scenarios", () => {
  it("complete through their target reactions", () => {
    for (const scenario of scenarios.filter((s) => s.targets.length > 0)) {
      const run = runReactions(scenario.reagents, scenario.heat);
      expect(run.performed.map((r) => r.id), scenario.id).toEqual(scenario.targets);
      const state = { vessel: scenario.vessel!, contents: run.contents, heated: scenario.heat, history: scenario.targets };
      expect(scenarioSteps(scenario).every((step) => step.done(state)), scenario.id).toBe(true);
    }
  });
});

describe("lab data integrity", () => {
  const productIds = new Set(reactions.flatMap((r) => r.products));

  it("keeps every shelf reagent defined and unique", () => {
    expect(new Set(shelf).size).toBe(shelf.length);
    for (const id of shelf) expect(substances[id], id).toBeDefined();
  });

  it("lets every reaction be reached from shelf reagents", () => {
    for (const r of reactions) {
      for (const id of r.reactants) {
        expect(shelf.includes(id) || productIds.has(id), `${r.id}: ${id} cannot be obtained`).toBe(true);
      }
    }
  });

  it("uses unique reaction ids", () => {
    expect(new Set(reactions.map((r) => r.id)).size).toBe(reactions.length);
  });

  it("only uses shelf reagents and known vessels in scenarios", () => {
    for (const s of scenarios) {
      for (const id of s.reagents) expect(shelf, `${s.id}: ${id}`).toContain(id);
      if (s.vessel) expect(Object.keys(vesselInfo)).toContain(s.vessel);
      for (const t of s.targets) expect(reactions.map((r) => r.id), `${s.id}: ${t}`).toContain(t);
    }
  });

  it("links every landing-page experiment to a scenario", () => {
    for (const exp of ["neutralization", "heating", "solutions", "reagents"]) {
      expect(scenarios.map((s) => s.id)).toContain(exp);
    }
  });
});

describe("every reaction can be performed", () => {
  for (const r of reactions) {
    it(r.id, () => {
      // Reactants that are themselves products (e.g. Cu(OH)₂) are made first, then the rest is added —
      // the same order a student would follow at the bench.
      let contents: string[] = [];
      for (const id of r.reactants.filter((x) => !shelf.includes(x))) {
        const maker = reactions.find((other) => other.products.includes(id) && other.id !== r.id && !other.requiresHeat)!;
        contents = [...contents, ...runReactions(maker.reactants, false).contents];
      }
      contents = [...contents, ...r.reactants.filter((x) => shelf.includes(x))];
      const run = runReactions(contents, Boolean(r.requiresHeat));
      expect(run.performed.map((p) => p.id)).toContain(r.id);
      for (const id of run.contents) expect(substances[id].state, `${id} is a gas left in the vessel`).not.toBe("g");
    });
  }
});

describe("reaction runs", () => {
  it("terminate and keep valid contents for every pair of shelf reagents", () => {
    for (const a of shelf) {
      for (const b of shelf) {
        if (a === b) continue;
        for (const heated of [false, true]) {
          const run = runReactions([a, b], heated);
          expect(run.performed.length).toBeLessThanOrEqual(6);
          for (const id of run.contents) expect(substances[id]).toBeDefined();
        }
      }
    }
  });

  it("does not react without heat when heat is required", () => {
    for (const r of reactions.filter((x) => x.requiresHeat)) {
      expect(runReactions(r.reactants, false).performed.map((p) => p.id)).not.toContain(r.id);
    }
  });

  it("turns phenolphthalein pink only in basic solution", () => {
    expect(isBasic(["NaOH", "Phph"])).toBe(true);
    expect(isBasic(["HCl", "Phph"])).toBe(false);
  });

  it("estimates pH sensibly", () => {
    expect(estimatePh([])).toBeNull();
    expect(estimatePh(["HCl"])).toBeLessThan(7);
    expect(estimatePh(["NaOH"])).toBeGreaterThan(7);
    expect(estimatePh(runReactions(["HCl", "NaOH"], false).contents)).toBe(7);
  });

  it("guides each scenario step by step to completion", () => {
    for (const scenario of scenarios.filter((s) => s.targets.length > 0)) {
      const steps = scenarioSteps(scenario);
      const empty = { vessel: scenario.vessel ?? "tube", contents: [], heated: false, history: [] };
      expect(steps[0].done({ ...empty, vessel: "dish" === scenario.vessel ? "tube" : "dish" }), scenario.id).toBe(false);
    }
  });
});
