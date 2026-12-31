import { describe, expect, it } from "vitest";
import { elements } from "../src/data/elements";
import { ATOMIC_WEIGHTS, calculateMolarMass } from "../src/lib/lab/calculator";
import { elementShelf, estimatePh, isBasic, runReactions, substances } from "../src/lib/lab/chemistry";
import { explainNoReactionForElements, getElementLabNote, getElementValenceInfo } from "../src/lib/lab/elements-lab";
import { STOICHIOMETRY_TEMPLATES, buildChemistryProblem, checkProblemStep } from "../src/lib/lab/problems";

describe("118 elements in virtual-lab", () => {
  it("registers all 118 elements in lab substances and atomic weights", () => {
    expect(elementShelf).toHaveLength(118);
    elements.forEach((el, index) => {
      expect(elementShelf[index]).toBe(el.symbol);
      expect(substances[el.symbol], el.symbol).toBeDefined();
      expect(substances[el.symbol].atomicNumber).toBe(el.atomicNumber);
      expect(ATOMIC_WEIGHTS[el.symbol]?.mass).toBe(el.atomicMass);
    });
  });

  it("provides valence profiles, sample compounds, and lab notes for all 118 elements", () => {
    for (const el of elements) {
      const profile = getElementValenceInfo(el);
      expect(profile.sampleCompound.formula.length).toBeGreaterThan(0);
      expect(calculateMolarMass(profile.sampleCompound.formula)).not.toBeNull();
      expect(getElementLabNote(el)).toContain(el.name.uz);
    }
  });

  it("models curated and dynamic 118-element reactions accurately", () => {
    // Alkali metals with water -> basic solution
    const naWater = runReactions(["Na", "H2O", "Phph"], false);
    expect(naWater.performed.map((r) => r.id)).toEqual(["sodium-water"]);
    expect(isBasic(naWater.contents)).toBe(true);
    expect(estimatePh(naWater.contents)).toBeGreaterThan(7);

    // Dynamic alkali metal (Rb) with water
    const rbWater = runReactions(["Rb", "H2O"], false);
    expect(rbWater.performed).toHaveLength(1);
    expect(isBasic(rbWater.contents)).toBe(true);

    // Dynamic lanthanide (Nd) with HCl
    const ndAcid = runReactions(["Nd", "HCl"], false);
    expect(ndAcid.performed).toHaveLength(1);
    expect(ndAcid.contents).toContain("dyn_Nd_Cl");

    // Noble gases & Beketov post-hydrogen metals do not react with dilute HCl
    expect(runReactions(["He", "HCl"], false).performed).toHaveLength(0);
    expect(runReactions(["Au", "HCl"], false).performed).toHaveLength(0);
    expect(explainNoReactionForElements(["Au", "HCl"], false)).toContain("vodoroddan");
    expect(explainNoReactionForElements(["Ne", "H2O"], false)).toContain("inert");

    // Heated oxidation works only when burner is on
    expect(runReactions(["C", "O"], false).performed).toHaveLength(0);
    expect(runReactions(["C", "O"], true).performed).toHaveLength(1);
  });
});

describe("chemistry problem builder and step-by-step tutor", () => {
  it("generates valid solvable problems across all 118 elements", () => {
    for (const el of elements) {
      for (const type of ["atom", "moles", "mass-fraction"] as const) {
        const problem = buildChemistryProblem({ type, elementSymbol: el.symbol });
        expect(problem.steps.length).toBeGreaterThanOrEqual(3);
        for (const step of problem.steps) {
          expect(Number.isFinite(step.expected), `${el.symbol}-${type}-${step.id}`).toBe(true);
          const check = checkProblemStep(step, String(step.expected));
          expect(check.valid, `${el.symbol}-${type}-${step.id}: ${check.feedback}`).toBe(true);
        }
      }
    }
  });

  it("generates stoichiometry problems from every lab reaction template and with custom yield", () => {
    for (const tpl of STOICHIOMETRY_TEMPLATES) {
      const p = buildChemistryProblem({
        type: "stoichiometry",
        reactionId: tpl.reactionId,
        massGrams: 10,
        yieldPercent: 80,
      });
      expect(p.steps).toHaveLength(4);
      for (const step of p.steps) {
        expect(checkProblemStep(step, String(step.expected).replace(".", ",")).valid).toBe(true);
      }
    }
  });

  it("validates solution problems and coaches 100x percentage errors", () => {
    const sol = buildChemistryProblem({ type: "solution", massGrams: 20, waterMassGrams: 180 });
    expect(sol.steps[0].expected).toBe(200);
    expect(sol.steps[1].expected).toBe(10);
    const forgot100 = checkProblemStep(sol.steps[1], "0.1");
    expect(forgot100.valid).toBe(false);
    expect(forgot100.feedback).toContain("100");
  });
});
