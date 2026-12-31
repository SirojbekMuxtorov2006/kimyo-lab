import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/lib/science/catalog";
import { LAB_CARDS, SIMS, TOPICS, type LabCard } from "../src/lib/science/sims";
import { challenge, defaults, lesson, questions, results, snap } from "../src/lib/science/sims/engine";
import type { Subject } from "../src/lib/science/sims/types";

const subjects = Object.keys(SIMS) as Subject[];
const all = subjects.flatMap((s) => SIMS[s]);
const get = (subject: Subject, id: string) => SIMS[subject].find((s) => s.id === id)!;
const out = (subject: Subject, id: string, v: Record<string, number>) => {
  const sim = get(subject, id);
  return results(sim, { ...defaults(sim), ...v })[sim.outputs[0].key];
};

describe("experiment catalogue", () => {
  it.each(subjects)("%s has exactly 70 experiments", (s) => expect(LAB_CARDS.filter((c) => c.subject === s)).toHaveLength(70));
  it("has unique ids, titles and assignable scenarios", () => {
    const unique = (xs: string[]) => expect(new Set(xs).size).toBe(xs.length);
    unique(LAB_CARDS.map((c) => `${c.subject}:${c.id}`));
    unique(CATALOG.map((c) => c.ref));
    unique(CATALOG.map((c) => c.scenario));
    expect(Math.max(...CATALOG.map((c) => c.ref.length))).toBeLessThanOrEqual(80);
  });
  it("uses known topics and three languages", () => {
    for (const c of LAB_CARDS as LabCard[]) {
      expect(TOPICS[c.subject].map((t) => t.id), c.id).toContain(c.topic);
      for (const text of [c.title, c.law]) for (const lang of ["uz", "ru", "en"] as const) expect(text[lang], `${c.id} ${lang}`).toBeTruthy();
      expect(c.law.ru, c.id).not.toBe(c.law.uz);
      expect(c.law.en, c.id).not.toBe(c.law.uz);
    }
  });
});

describe.each(all.map((s) => [`${s.subject}/${s.id}`, s] as const))("%s", (_, sim) => {
  it("stays finite and drawable over the whole slider range", () => {
    const base = defaults(sim);
    const corners = [0, 1].map((k) => Object.fromEntries(sim.inputs.map((x) => [x.key, snap(x, k)])));
    const sweeps = sim.inputs.flatMap((x) => Array.from({ length: 21 }, (_v, n) => ({ ...base, [x.key]: snap(x, n / 20) })));
    for (const v of [base, ...corners, ...sweeps]) {
      const r = results(sim, v);
      for (const y of Object.values(r)) expect(Number.isFinite(y), JSON.stringify(v)).toBe(true);
      const check = (p: unknown): void => {
        if (typeof p === "number") expect(Number.isFinite(p), JSON.stringify(v)).toBe(true);
        else if (typeof p === "string") expect(p).not.toMatch(/NaN|undefined/);
        else if (Array.isArray(p)) p.forEach(check);
        else if (p && typeof p === "object") Object.entries(p).forEach(([k, x]) => k !== "a2" && check(x));
      };
      check(sim.scene(v, r).params);
    }
    for (const x of sim.inputs) {
      expect(x.value).toBeGreaterThanOrEqual(x.min);
      expect(x.value).toBeLessThanOrEqual(x.max);
      expect(snap(x, (x.value - x.min) / (x.max - x.min)), `${x.key} default is on a step`).toBeCloseTo(x.value, 6);
    }
  });
  it("has at least two questions, a challenge and a lesson", () => {
    const qs = questions(sim);
    expect(qs.length).toBeGreaterThanOrEqual(2);
    for (const item of qs) expect(new Set(item.options.map((x) => x.uz)).size).toBe(item.options.length);
    expect(challenge(sim)).not.toBeNull();
    for (const lang of ["uz", "ru", "en"] as const) expect(lesson(sim, defaults(sim), lang).join(" ")).not.toMatch(/undefined|NaN|—\s*$/);
  });
});

/** Reference values worked out by hand or taken from textbooks. */
describe("reference values", () => {
  it.each([
    ["physics", "newton2", { F: 20, m: 4 }, 5],
    ["physics", "projectile", { v: 20, ang: 45 }, 40.77],
    ["physics", "satellite", { h: 400 }, 7.67],
    ["physics", "press", { F1: 50, S1: 5, S2: 100 }, 1000],
    ["physics", "carnot", { K1: 600, K2: 300 }, 50],
    ["physics", "idealgas", { n: 1, K: 300, V: 25 }, 99.77],
    ["physics", "ohm", { U: 12, R: 4 }, 3],
    ["physics", "coulomb", { q1: 1, q2: 1, r: 1 }, 0.008988],
    ["physics", "refraction", { ang: 30, n: 1.5 }, 19.47],
    ["physics", "bohr", { n: 2 }, -3.4],
    ["physics", "halflife", { t: 16, Th: 8 }, 25],
    ["physics", "debroglie", { U: 150 }, 100.1],
    ["chemistry", "mole", { mg: 36, M: 18 }, 2],
    ["chemistry", "avgmass", { x: 76 }, 35.45],
    ["chemistry", "lattice", { r: 281, z: 1 }, 768],
    ["chemistry", "phstrong", { c: 0.1 }, 1],
    ["chemistry", "phbase", { c: 0.01 }, 12],
    ["chemistry", "weakacid", { c: 0.1, pKa: 4.75 }, 2.88],
    ["chemistry", "titration", { ca: 0.1, Vb: 25 }, 7],
    ["chemistry", "buffer", { c1: 0.1, c2: 0.1 }, 4.75],
    ["chemistry", "hydrolysis", { c: 0.1, pKa: 4.75 }, 8.875],
    ["chemistry", "faraday", { I: 2, t: 30 }, 1.186],
    ["chemistry", "galvanic", { E1: 0.34, E2: -0.76 }, 1.1],
    ["chemistry", "esterification", { n: 1 }, 66.67],
    ["chemistry", "freezing", { mg: 58 }, -3.69],
    ["biology", "osmosis", { c: 0.3 }, 0],
    ["biology", "hardyweinberg", { q: 0.5 }, 50],
    ["biology", "michaelis", { S: 5, Km: 5, Vm: 100 }, 50],
    ["biology", "membranepotential", { a: 4, b: 140 }, -94.96],
    ["biology", "poiseuille", { x: 50 }, 6.25],
    ["biology", "markrecapture", { M: 50, C: 60, R: 10 }, 300],
    ["biology", "herdimmunity", { R0: 4 }, 75],
    ["biology", "reflexarc", { s: 20 }, 201.9],
  ] as const)("%s/%s", (subject, id, v, expected) => {
    expect(Math.abs(out(subject, id, v) - expected)).toBeLessThanOrEqual(Math.max(0.005, Math.abs(expected) * 0.006));
  });
});
