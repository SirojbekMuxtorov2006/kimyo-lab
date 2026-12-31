import type { L } from "@/lib/science/i18n";
import type { DnaBase, Genotype } from "@/lib/science/biology";
import { G, lens } from "@/lib/science/physics";
import type { Box, Draw } from "./flat-stage";
import { INK, MUTED, type Pt, seeded, TAU } from "./pen";
import { bench, bubbles, bulb, candle, flow, thermometer } from "./scenes";

const RAD = Math.PI / 180;

/* ── physics ── */

export const drawPendulum: Draw<{ length: number; amplitude: number; running: boolean }> = (pen, { length, amplitude, running }, { dt, mem }) => {
  const key = Math.round(length * 100) * 1000 + Math.round(amplitude);
  if (mem.key !== key) Object.assign(mem, { key, theta: amplitude * RAD, omega: 0, time: 0 });
  if (running) {
    mem.time += dt;
    // small fixed sub-steps keep the swing stable even after a dropped frame
    for (let n = 0; n < 20; n++) {
      mem.omega -= (G / length) * Math.sin(mem.theta) * (dt / 20);
      mem.theta += mem.omega * (dt / 20);
    }
  }
  const top: Pt = [0, 3.75];
  const at = (a: number, r: number): Pt => [top[0] + Math.sin(a) * r, top[1] - Math.cos(a) * r];
  bench(pen);
  pen.rect(-2.5, 3.75, 5, 0.16, { fill: "#64748b" }, 0.03);
  pen.line([top, at(0, length + 0.35)], MUTED, 1.5, [0.1, 0.08]);
  const a0 = amplitude * RAD;
  pen.line(Array.from({ length: 41 }, (_, n) => at(-a0 + (n / 40) * 2 * a0, length)), "#facc15", 1.5, [0.08, 0.08]);
  const ball = at(mem.theta, length);
  pen.line([top, ball], INK, 2);
  pen.circle(...top, 0.07, { fill: INK });
  pen.circle(...ball, 0.22, { fill: "#d1a24a", stroke: "#7c5a1a", w: 2.5 });
  pen.tag(`L = ${length.toFixed(1)} m`, -2.3, 3.1);
  pen.tag(`t = ${mem.time.toFixed(1)} s`, 2.3, 3.1);
};

export const drawIncline: Draw<{ angle: number; mu: number; run: number; acceleration: number; time: number; track: number }> = (pen, { angle, mu, run, acceleration, time, track }, { dt, mem }) => {
  if (mem.run !== run) Object.assign(mem, { run, t: 0 });
  if (run) mem.t = Math.min(mem.t + dt, time || 0);
  const s = run ? (acceleration * mem.t ** 2) / 2 : 0;
  const a = angle * RAD;
  // the drawn ramp is as long as the real 4 m track, scaled to fit when it is steep
  const k = Math.min(1.25, 3.2 / (Math.sin(a) * track + 0.7));
  const foot: Pt = [(Math.cos(a) * track * k) / 2, 0];
  const up = (d: number, off = 0): Pt => [foot[0] - Math.cos(a) * d * k + Math.sin(a) * off, foot[1] + Math.sin(a) * d * k + Math.cos(a) * off];
  bench(pen);
  pen.poly([foot, up(track), [up(track)[0], 0]], { fill: "#c9955c", a: 0.35 + mu * 0.35, stroke: "#c9955c", w: 4 });
  for (let n = 0; n <= 8; n++) pen.line([up(n / 2), up(n / 2, -0.1)], INK, 1.5);
  const d = track - 0.25 - s;
  const corner = (dx: number, off: number) => up(d + dx, off);
  pen.poly([corner(-0.25, 0.03), corner(0.25, 0.03), corner(0.25, 0.03 + 0.5 * k), corner(-0.25, 0.03 + 0.5 * k)], { fill: "#d1a24a", stroke: "#7c5a1a", w: 2 });
  const c = corner(0, 0.28 * k);
  pen.arrow(c[0], c[1], 0, -0.95, "#fb7185");
  pen.text("mg", c[0] + 0.32, c[1] - 0.8, 0.24, "#fda4af");
  pen.arrow(c[0], c[1], Math.sin(a) * 0.95 * Math.cos(a), Math.cos(a) ** 2 * 0.95, "#7dd3fc");
  pen.text("N", c[0] + Math.sin(a) * 0.95 * Math.cos(a) + 0.22, c[1] + Math.cos(a) ** 2 * 0.95, 0.24, "#7dd3fc");
  if (mu > 0) {
    const f = Math.min(Math.sin(a), mu * Math.cos(a)) * 0.95;
    pen.arrow(c[0], c[1], -Math.cos(a) * f, Math.sin(a) * f, "#facc15");
  }
  pen.line(Array.from({ length: 13 }, (_, n) => { const b = Math.PI - (n / 12) * a; return [foot[0] + Math.cos(b) * 0.8, Math.sin(b) * 0.8]; }), "#a3e635", 2.5);
  pen.tag(`α = ${Math.round(angle)}°`, foot[0] - 1.5, 0.28);
  pen.tag(`t = ${mem.t.toFixed(2)} s`, 2.3, 3.6);
};

export interface CircuitParams { voltage: number; parallel: boolean; current: number; i1: number; i2: number; p1: number; p2: number; u1: number; u2: number }
export const drawCircuit: Draw<CircuitParams> = (pen, { voltage, parallel, current, i1, i2, p1, p2, u1, u2 }, clock) => {
  const loop = (y: number): Pt[] => [[-2.6, 0.7], [-2.6, y], [2.6, y], [2.6, 0.7], [-2.6, 0.7]];
  const speed = (i: number) => Math.min(0.5, i * 0.05);
  const glow = (p: number) => Math.min(1, Math.sqrt(p / 40));
  const lamp = (x: number, y: number, p: number, label: string) => {
    pen.circle(x, y, 0.42, { fill: "#14240a" });
    pen.line([[x - 0.42, y], [x - 0.28, y]], "#ef4444", 5);
    pen.line([[x + 0.28, y], [x + 0.42, y]], "#ef4444", 5);
    bulb(pen, x, y, glow(p));
    pen.tag(label, x, y + 0.6);
  };
  if (parallel) {
    for (const y of [3.1, 1.8]) pen.line(loop(y), "#ef4444", 5);
    flow(pen, loop(3.1), clock.phase(speed(i1), "a"), 20, "#a5f3fc");
    flow(pen, loop(1.8), clock.phase(speed(i2), "b"), 16, "#a5f3fc");
    lamp(0, 3.1, p1, `R₁: ${i1.toFixed(2)} A`);
    lamp(0, 1.8, p2, `R₂: ${i2.toFixed(2)} A`);
  } else {
    pen.line(loop(2.7), "#ef4444", 5);
    flow(pen, loop(2.7), clock.phase(speed(current), "s"), 24, "#a5f3fc");
    lamp(-1.2, 2.7, p1, `R₁: ${u1.toFixed(1)} V`);
    lamp(1.2, 2.7, p2, `R₂: ${u2.toFixed(1)} V`);
  }
  pen.rect(-0.75, 0.4, 1.5, 0.6, { fill: "#1e3a8a", stroke: INK, w: 2 }, 0.08);
  pen.text(`${voltage.toFixed(0)} V`, 0, 0.7, 0.28, "#ffffff");
  pen.text("−", -1, 0.95, 0.28);
  pen.text("+", 1, 0.95, 0.28);
  pen.circle(2.6, 1.35, 0.33, { fill: "#f8fafc", stroke: "#334155", w: 3 });
  pen.text("A", 2.6, 1.35, 0.28, "#111827");
};

export const LENS_BOX: Box = [-6, 6, -2.7, 2.7];
const CM = 0.09; // scene units per centimetre
export const drawLens: Draw<{ f: number; d: number }> = (pen, { f, d }) => {
  const { image, kind, magnification } = lens(f, d);
  const h = 0.8;
  const x = -d * CM;
  const xi = Math.max(-6, Math.min(6, image * CM));
  const hi = Math.max(-2.5, Math.min(2.5, h * magnification));
  const far = (from: Pt, slope: number): Pt => [5.8, from[1] + slope * (5.8 - from[0])];
  pen.line([[-6, 0], [6, 0]], INK, 1.8);
  for (let cm = -65; cm <= 65; cm += 5) pen.line([[cm * CM, 0], [cm * CM, cm % 10 ? -0.06 : -0.12]], INK, 1.5);
  pen.curve([0, 1.5], [[[0.32, 0.7], [0.32, -0.7], [0, -1.5]], [[-0.32, -0.7], [-0.32, 0.7], [0, 1.5]]], { fill: "#bae6fd", a: 0.45, stroke: "#cfe3ea", w: 2.5 });
  for (const s of [-1, 1]) for (const [k, name] of [[1, "F"], [2, "2F"]] as const) {
    pen.circle(s * f * k * CM, 0, 0.07, { fill: "#facc15" });
    pen.text(name, s * f * k * CM, -0.32, 0.26, "#fde68a");
  }
  const tip: Pt = [x, h];
  const hit: Pt = [0, h];
  pen.line([tip, hit, far(hit, -h / (f * CM))], "#fbbf24", 3.5);
  pen.line([tip, far(tip, -h / (d * CM))], "#7dd3fc", 3.5);
  if (kind === "virtual") {
    pen.line([hit, [xi, hi]], "#fbbf24", 2, [0.15, 0.1]);
    pen.line([tip, [xi, hi]], "#7dd3fc", 2, [0.15, 0.1]);
  }
  candle(pen, x, 0, h);
  if (kind !== "none") candle(pen, xi, 0, hi, true);
};

/* ── biology ── */

export type CellType = "plant" | "animal";
export interface Organelle {
  id: string;
  name: L;
  about: L;
  color: string;
  only?: CellType;
  at: Pt[];
  size: Pt;
}

export const drawCell: Draw<{ type: CellType; selected: string; label: string; organelles: Organelle[] }> = (pen, { type, selected, label, organelles }) => {
  if (type === "plant") {
    pen.rect(-3, 0.15, 6, 3.7, { fill: "#a3e635", a: 0.22, stroke: "#65a30d", w: 9 }, 0.35);
    pen.rect(-2.86, 0.29, 5.72, 3.42, { stroke: "#bef264", w: 2.5 }, 0.28);
  } else {
    pen.ellipse(0, 2, 2.95, 1.85, { fill: "#fb7185", a: 0.2 });
    pen.ellipse(0, 2, 2.95, 1.85, { stroke: "#fda4af", w: 6 });
  }
  let tag: Pt | null = null;
  for (const o of organelles) o.at.forEach(([x, y], n) => {
    const [rx, ry] = o.size;
    const lean = o.id === "mito" ? n * 0.8 : 0;
    const on = o.id === selected;
    if (on) pen.ellipse(x, y, rx + 0.1, ry + 0.1, { stroke: "#ffffff", w: 4 }, lean);
    pen.ellipse(x, y, rx, ry, { fill: o.color, stroke: "#0b1405", w: 1.5, a: o.id === "vacuole" ? 0.6 : 1 }, lean);
    pen.turn(x, y, lean, () => {
      if (o.id === "nucleus") pen.circle(x + 0.12, y + 0.08, 0.26, { fill: "#4c1d95" });
      if (o.id === "mito") pen.line(Array.from({ length: 9 }, (_, k) => [x - rx * 0.75 + (k / 8) * rx * 1.5, y + (k % 2 ? 1 : -1) * ry * 0.55]), "#9a3412", 3);
      if (o.id === "chloro") for (const dx of [-0.22, 0, 0.22]) for (const dy of [-0.08, 0, 0.08]) pen.rect(x + dx - 0.07, y + dy - 0.025, 0.14, 0.05, { fill: "#14532d" }, 0.02);
    });
    if (on && n === 0) tag = [x, Math.min(3.6, y + ry + 0.32)];
  });
  if (tag) pen.tag(label, tag[0], tag[1], 0.25);
};
/** The organelle under a point of the drawing, if any. */
export const organelleAt = (organelles: Organelle[], x: number, y: number) =>
  organelles.toReversed().find((o) => o.at.some(([ox, oy]) => ((x - ox) / (o.size[0] + 0.08)) ** 2 + ((y - oy) / (o.size[1] + 0.08)) ** 2 <= 1))?.id;

export const drawDna: Draw<{ template: DnaBase[]; built: DnaBase[]; colors: Record<DnaBase, string> }> = (pen, { template, built, colors }, clock) => {
  const turn = clock.phase(0.4);
  const at = (n: number) => {
    const a = turn + n * 0.55;
    return { x: -2.75 + n * 0.5, dy: Math.cos(a) * 1.15, z: Math.sin(a) };
  };
  const y = 2;
  pen.line(template.map((_, n) => [at(n).x, y + at(n).dy]), INK, 6);
  if (built.length > 1) pen.line(built.map((_, n) => [at(n).x, y - at(n).dy]), "#84cc16", 6);
  template.forEach((base, n) => {
    const { x, dy, z } = at(n);
    const pair = built[n];
    const wide = Math.abs(dy) > 0.45;
    pen.line([[x, y + dy], [x, y]], colors[base], 9);
    pen.circle(x, y + dy, 0.13 + z * 0.025, { fill: "#f8fafc" });
    if (pair) {
      pen.line([[x, y], [x, y - dy]], colors[pair], 9);
      pen.circle(x, y - dy, 0.13 - z * 0.025, { fill: "#a3e635" });
      if (wide) pen.text(pair, x + 0.17, y - dy / 2, 0.2);
    } else if (n === built.length) pen.circle(x, y - dy, 0.15, { stroke: "#ffffff", w: 3 });
    if (wide) pen.text(base, x + 0.17, y + dy / 2, 0.2);
  });
};

export const drawPhotosynthesis: Draw<{ light: number; co2: number; temp: number; rate: number }> = (pen, { light, co2, temp, rate }, clock) => {
  bench(pen);
  const lamp = light / 100;
  pen.poly([[-2.35, 3.1], [-2.05, 2.75], [1, 0.2], [1, 2.6]], { fill: "#fde68a", a: lamp * 0.3 });
  pen.rect(-1, 0.03, 2, 2.55, { fill: "#38bdf8", a: 0.35 });
  for (const [x, lean] of [[-0.45, 0.12], [0, 0], [0.45, -0.12]]) pen.turn(x, 0.05, lean, () => {
    pen.line([[x, 0.05], [x, 1.65]], "#3f7d20", 4);
    for (let n = 0; n < 11; n++) for (const s of [-1, 1]) pen.ellipse(x + s * 0.15, 0.2 + n * 0.135, 0.16, 0.05, { fill: n % 3 ? "#4caf34" : "#6cc644" }, s * 0.5);
  });
  // an inverted funnel and a test tube collect the oxygen
  pen.line([[-0.8, 1.75], [-0.13, 2.25], [-0.13, 3.55], [0, 3.7], [0.13, 3.55], [0.13, 2.25], [0.8, 1.75]], "#cfe3ea", 3);
  const k = Math.min(1, rate / 80);
  if (rate > 0) bubbles(pen, clock, k, 0, 0.6, 0.5, 1.95, 40);
  if (rate > 0) bubbles(pen, { ...clock, phase: (r) => clock.phase(r, "tube") }, k * 0.4, 0, 0.1, 2.1, 3.4, 30);
  pen.line([[-1.05, 3], [-1, 0.03], [1, 0.03], [1.05, 3]], "#cfe3ea", 5);
  thermometer(pen, 0.8, 0.4, temp / 50);
  pen.line([[-2.6, 0.05], [-2.75, 2.6], [-2.3, 3.2]], "#94a3b8", 6);
  pen.rect(-3, 0, 0.8, 0.12, { fill: "#64748b" }, 0.03);
  pen.circle(-2.1, 2.95, 0.17, { fill: lamp > 0.02 ? "#fff2b0" : "#6b6440" });
  pen.poly([[-2.45, 2.95], [-2, 3.4], [-1.8, 2.95], [-2.15, 2.65]], { fill: "#475569", stroke: INK, w: 1.5 });
  pen.rect(1.65, 0.02, 0.75, 1.1, { fill: "#e0f2fe", a: 0.2, stroke: "#cfe3ea", w: 2.5 }, 0.08);
  pen.rect(1.68, 0.05, 0.69, 0.05 + co2 * 4.5, { fill: "#f8fafc" }, 0.04);
  pen.rect(1.8, 1.12, 0.45, 0.16, { fill: "#2563eb" }, 0.03);
  pen.text("NaHCO₃", 2.02, 1.5, 0.22);
  pen.tag(`${Math.round(rate)} O₂ / min`, 2.05, 2.6, 0.26);
};

const pea = (genotype: Genotype) => (genotype === "aa" ? "#4ade80" : "#facc15");
export const drawMendel: Draw<{ p1: Genotype; p2: Genotype; cells: Genotype[] }> = (pen, { p1, p2, cells }) => {
  const s = 1.35;
  const [x0, y0] = [-0.95, 0.15];
  const parent = (x: number, y: number, g: Genotype, name: string) => {
    pen.text(name, x, y + 0.72, 0.26, "#cbd5c0");
    pen.circle(x, y, 0.42, { fill: pea(g), stroke: "#0b1405", w: 2 });
    pen.text(g, x, y, 0.3, "#1a2407");
  };
  parent(-2.4, 2.35, p1, "P₁");
  parent(2.55, 2.35, p2, "P₂");
  [...p2].forEach((a, n) => pen.text(a, x0 + (n + 0.5) * s, y0 + 2 * s + 0.3, 0.36, "#fde68a"));
  [...p1].forEach((a, n) => pen.text(a, x0 - 0.3, y0 + (1.5 - n) * s, 0.36, "#fde68a"));
  cells.forEach((g, n) => {
    const [x, y] = [x0 + (n % 2) * s, y0 + (1 - Math.floor(n / 2)) * s];
    pen.rect(x, y, s, s, { fill: "#0b1405", stroke: "#a3e635", w: 2 });
    for (let k = 0; k < 3; k++) pen.circle(x + s / 2 + (k - 1) * 0.36, y + 0.88 + Math.sin((k * TAU) / 4) * 0.06, 0.17 + seeded(k) * 0.02, { fill: pea(g), stroke: "#14532d", w: 1.5 });
    pen.text(g, x + s / 2, y + 0.38, 0.32);
  });
};
