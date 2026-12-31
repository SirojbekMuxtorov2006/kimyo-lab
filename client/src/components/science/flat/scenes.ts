import type { SceneKind, SceneParams } from "@/lib/science/sims/types";
import type { Clock, Draw } from "./flat-stage";
import { drawMolecule, flatMol } from "./molecule";
import { clamp, INK, lerp, mixHex, MUTED, type Pen, type Pt, seeded, TAU } from "./pen";

/** The bench is y = 0; every scene stays inside x ∈ [-3.2, 3.2], y ∈ [0, 4]. */

const GLASS = "#cfe3ea";
const METAL = "#94a3b8";
const RAD = Math.PI / 180;

/* ── shared parts ── */

export const bench = (pen: Pen, x0 = -3.1, x1 = 3.1) => pen.line([[x0, 0], [x1, 0]], MUTED, 3);

/** A straight-sided open vessel with its liquid. */
function vessel(pen: Pen, x: number, y: number, w: number, h: number, level: number, color: string) {
  if (level > 0) pen.rect(x - w / 2, y, w, level, { fill: color, a: 0.8 }, 0.08);
  pen.line([[x - w / 2 - 0.06, y + h], [x - w / 2, y + h - 0.06], [x - w / 2, y + 0.06], [x - w / 2 + 0.06, y], [x + w / 2 - 0.06, y], [x + w / 2, y + 0.06], [x + w / 2, y + h - 0.06], [x + w / 2 + 0.06, y + h]], GLASS, 4);
}
export function bubbles(pen: Pen, clock: Clock, k: number, x: number, half: number, y0: number, y1: number, max = 34) {
  const phase = clock.phase(0.35 + k * 0.5, `b${x}`);
  for (let n = 0; n < Math.round(k * max); n++) {
    const u = (phase * (0.6 + seeded(n) * 0.8) + seeded(n + 50)) % 1;
    pen.circle(x + (seeded(n + 9) * 2 - 1) * half * 0.88 + Math.sin(u * 9 + n) * 0.03, y0 + u * (y1 - y0), 0.03 + seeded(n + 3) * 0.045, { fill: "#ffffff", a: 0.75 });
  }
}
export function flame(pen: Pen, t: number, x: number, y: number, size: number, color = "#38a3ff") {
  if (size < 0.03) return;
  const h = size * 1.35 * (1 + Math.sin(t * 17) * 0.05);
  const w = size * 0.34;
  const drop = (k: number, fill: string, a: number) =>
    pen.curve([x, y], [[[x - w * 1.5 * k, y], [x - w * k, y + h * 0.45 * k], [x + Math.sin(t * 11) * 0.03, y + h * k]], [[x + w * k, y + h * 0.45 * k], [x + w * 1.5 * k, y], [x, y]]], { fill, a });
  drop(1, color, 0.85);
  drop(0.55, "#ffffff", 0.7);
}
export function burner(pen: Pen, t: number, size: number, color?: string) {
  pen.rect(-0.4, 0, 0.8, 0.12, { fill: "#64748b" }, 0.05);
  pen.rect(-0.1, 0.12, 0.2, 0.36, { fill: "#d1a24a" }, 0.03);
  flame(pen, t, 0, 0.48, size, color);
}
export function thermometer(pen: Pen, x: number, y: number, k: number) {
  pen.rect(x - 0.06, y, 0.12, 1.75, { fill: "#f8fafc", stroke: "#64748b", w: 1.5 }, 0.06);
  pen.circle(x, y, 0.12, { fill: "#ef4444" });
  pen.rect(x - 0.025, y, 0.05, 0.12 + clamp(k) * 1.5, { fill: "#ef4444" });
}
export function bulb(pen: Pen, x: number, y: number, glow: number) {
  const g = clamp(glow);
  if (g > 0.02) for (const k of [1.9, 1.45]) pen.circle(x, y, 0.3 * k, { fill: "#fde047", a: g * 0.22 });
  pen.circle(x, y, 0.3, { fill: mixHex("#3b4a30", "#fff3a6", g), stroke: INK, w: 2 });
  pen.line([[x - 0.12, y - 0.1], [x - 0.06, y + 0.08], [x, y - 0.04], [x + 0.06, y + 0.08], [x + 0.12, y - 0.1]], g > 0.4 ? "#b45309" : INK, 1.5);
  pen.rect(x - 0.12, y - 0.42, 0.24, 0.14, { fill: METAL }, 0.03);
}
export function candle(pen: Pen, x: number, axis: number, h: number, ghost = false) {
  const up = Math.sign(h) || 1;
  const n = Math.abs(h);
  const a = ghost ? 0.55 : 1;
  const w = 0.09 + n * 0.05;
  pen.rect(x - w, up > 0 ? axis : axis - n * 0.68, w * 2, n * 0.68, { fill: "#f5e6c8", a }, 0.02);
  pen.ellipse(x, axis + up * n * 0.84, 0.05 + n * 0.05, n * 0.16, { fill: "#f59e0b", a });
}
/** Even dots that travel along a closed or open path. */
export function flow(pen: Pen, path: Pt[], u0: number, count: number, color: string, r = 0.055) {
  const parts = path.slice(1).map((p, n) => Math.hypot(p[0] - path[n][0], p[1] - path[n][1]));
  const total = parts.reduce((a, b) => a + b, 0);
  for (let k = 0; k < count; k++) {
    let d = ((((u0 + k / count) % 1) + 1) % 1) * total;
    let n = 0;
    while (n < parts.length - 1 && d > parts[n]) d -= parts[n++];
    const s = d / parts[n];
    pen.circle(lerp(path[n][0], path[n + 1][0], s), lerp(path[n][1], path[n + 1][1], s), r, { fill: color });
  }
}
/** Particles in straight flight with bounces inside a rectangle or an ellipse. */
function swarm(pen: Pen, phase: number, o: { n: number; color: string; x: number; y: number; hx: number; hy: number; size: number; offset?: number; round?: boolean; keep?: (x: number, y: number) => Pt }) {
  const tri = (x: number) => 1 - 4 * Math.abs(Math.round(x) - x);
  for (let k = 0; k < Math.min(260, Math.round(o.n)); k++) {
    const i = k + (o.offset ?? 0);
    const [a, b] = [seeded(i), seeded(i + 100)];
    let [x, y] = [tri(a * 7 + phase * (0.06 + b * 0.1)), tri(b * 9 + phase * (0.06 + a * 0.1))];
    if (o.round) [x, y] = [x * Math.sqrt(1 - (y * y) / 2), y * Math.sqrt(1 - (x * x) / 2)];
    let at: Pt = [o.x + x * o.hx, o.y + y * o.hy];
    if (o.keep) at = o.keep(...at);
    pen.circle(at[0], at[1], o.size, { fill: o.color });
  }
}
const scaleMarks = (pen: Pen, x: number, y0: number, y1: number, step: number) => {
  pen.rect(x - 0.12, y0, 0.24, y1 - y0, { fill: "#fde68a" }, 0.03);
  for (let n = 0; y0 + n * step <= y1 + 1e-6; n++) pen.line([[x - 0.12, y0 + n * step], [x + (n % 5 ? -0.02 : 0.06), y0 + n * step]], "#3f2a06", 1.2);
};
function stand(pen: Pen, x: number, height: number, arm: number) {
  pen.rect(x - 0.45, 0, 0.9, 0.12, { fill: "#64748b" }, 0.03);
  pen.line([[x, 0.1], [x, height], [x + arm, height]], METAL, 6);
}
const DIGITS = "₀₁₂₃₄₅₆₇₈₉";

/* ── one drawing per kind of scene ── */

type Scenes = { [K in SceneKind]: Draw<SceneParams[K]> };

export const SCENES: Scenes = {
  track(pen, { v, a = 0, size = 0.5, arrow = 0, color = "#2563eb" }, { t }) {
    const stop = a < 0 ? v / -a : Infinity;
    // how long the cart needs to cross the bench, so every run restarts cleanly
    const cross = Math.abs(a) < 1e-6 ? (v > 0 ? 5 / v : 9) : v * v + 10 * a >= 0 ? (-v + Math.sqrt(v * v + 10 * a)) / a : stop + 1.5;
    const time = t % Math.max(1, Math.min(9, cross));
    const s = Math.min(time, stop);
    const x = -2.5 + clamp(v * s + (a * s * s) / 2, 0, 5);
    pen.rect(-3, 0, 6, 0.12, { fill: "#64748b" }, 0.03);
    for (let n = 0; n <= 20; n++) pen.line([[-2.5 + n * 0.25, 0.12], [-2.5 + n * 0.25, n % 2 ? 0.05 : 0]], INK, 1.2);
    for (const dx of [-0.32, 0.32]) {
      pen.circle(x + dx, 0.28, 0.16, { fill: "#1f2937", stroke: INK, w: 2 });
      pen.turn(x + dx, 0.28, -(x + 2.5) / 0.16, () => pen.line([[x + dx - 0.12, 0.28], [x + dx + 0.12, 0.28]], METAL, 2));
    }
    pen.rect(x - 0.55, 0.4, 1.1, 0.26, { fill: color, stroke: "#0b1405", w: 1 }, 0.07);
    pen.rect(x - size / 2, 0.66, size, size, { fill: "#d1a24a", stroke: "#7c5a1a", w: 2 }, 0.05);
    pen.text("m", x, 0.66 + size / 2, 0.24, "#2b1d05");
    if (arrow) pen.arrow(x + Math.sign(arrow) * 0.62, 0.95, arrow * 1.1, 0, arrow < 0 ? "#fb7185" : "#a3e635", 6);
  },
  fall(pen, { h, time, size = 0.22, color = "#ef4444" }, { t }) {
    const k = clamp((t % (time + 1)) / time);
    bench(pen);
    scaleMarks(pen, -0.95, 0, 3.8, 0.2);
    pen.rect(-0.5, h + size * 2, 1, 0.07, { fill: METAL }, 0.02);
    // where the ball was at equal moments: the gaps grow
    for (let n = 1; n < 5; n++) if (k > n / 5) pen.circle(0, size + h * (1 - (n / 5) ** 2), size, { stroke: color, w: 1.5, a: 0.45 });
    pen.circle(0, size + h * (1 - k * k), size, { fill: color, stroke: "#7f1d1d", w: 2 });
    pen.arrow(0.9, Math.max(1, h * 0.8), 0, -0.8, "#38bdf8");
    pen.text("g", 1.15, Math.max(1, h * 0.8) - 0.4, 0.28, "#7dd3fc");
  },
  proj(pen, { v, ang, g, range }, { t }) {
    const k = 5.2 / range;
    const a = ang * RAD;
    const total = (2 * v * Math.sin(a)) / g;
    const x0 = ang > 88 ? 0 : -2.6;
    const at = (s: number): Pt => [x0 + v * Math.cos(a) * s * k, 0.2 + (v * Math.sin(a) * s - (g * s * s) / 2) * k];
    const top = (((v * Math.sin(a)) ** 2) / (2 * g)) * k;
    bench(pen);
    // a very high shot is shrunk so its peak stays in the picture
    pen.turn(x0, 0.2, 0, () => {
      pen.line(Array.from({ length: 41 }, (_, n) => at((n / 40) * total)), "#facc15", 2.5, [0.1, 0.08]);
      const now = at(Math.min(total, t % (total + 0.7)));
      pen.circle(now[0], now[1], 0.13, { fill: "#ef4444", stroke: "#fecaca", w: 1.5 });
    }, Math.min(1, 3.5 / (top + 0.2)));
    pen.turn(x0, 0.2, a, () => pen.rect(x0 - 0.15, 0.08, ang > 88 ? 0.4 : 0.75, 0.24, { fill: "#475569", stroke: INK, w: 1.5 }, 0.05));
    pen.circle(x0, 0.14, 0.2, { fill: "#7c2d12", stroke: INK, w: 1.5 });
  },
  spring(pen, { x, w, amp, size = 0.4 }, clock) {
    const len = 1.1 + x + Math.cos(clock.phase(w)) * amp;
    stand(pen, -1.3, 3.75, 1.3);
    scaleMarks(pen, 1.1, 0.3, 3.7, 0.2);
    const turns = 11;
    const coil: Pt[] = [[0, 3.75], [0, 3.65]];
    for (let n = 0; n < turns * 2; n++) coil.push([n % 2 ? 0.2 : -0.2, 3.65 - ((n + 0.5) / (turns * 2)) * (len - 0.2)]);
    coil.push([0, 3.75 - len + 0.1], [0, 3.75 - len]);
    pen.line(coil, "#e2e8f0", 3);
    const y = 3.75 - len;
    pen.rect(-size, y - size * 1.3, size * 2, size * 1.3, { fill: "#d1a24a", stroke: "#7c5a1a", w: 2 }, 0.05);
    pen.line([[size, y - 0.05], [0.98, y - 0.05]], "#fb7185", 3);
  },
  orbit(pen, { r, w, core, body, coreSize = 0.3, n = 1, size = 0.16 }, clock) {
    const phase = clock.phase(w);
    const c: Pt = [0, 1.95];
    pen.circle(...c, r, { stroke: MUTED, w: 2 });
    for (let k = 0; k < n; k++) {
      const a = phase + (k / n) * TAU;
      const [x, y] = [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
      pen.line([c, [x, y]], "#facc15", 1.5, [0.08, 0.06]);
      pen.circle(x, y, size, { fill: body, stroke: "#0b1405", w: 1 });
    }
    pen.circle(...c, coreSize, { fill: core, stroke: INK, w: 1.5 });
  },
  tank(pen, { level, block, sub, color = "#38bdf8", blockColor = "#f59e0b" }, { t }) {
    const water = level * 2.6;
    const y = sub > 1 ? 0.06 : Math.max(0.06, water - block * sub + Math.sin(t * 1.6) * 0.02);
    bench(pen);
    pen.rect(-block / 2, y, block, block, { fill: blockColor, stroke: "#2b1d05", w: 2 }, 0.03);
    pen.rect(-1.5, 0.03, 3, water, { fill: color, a: 0.5 });
    pen.line([[-1.5, 2.95], [-1.5, 0.03], [1.5, 0.03], [1.5, 2.95]], GLASS, 4);
    for (let n = 1; n < 6; n++) pen.line([[-1.5, n * 0.5], [-1.3, n * 0.5]], GLASS, 1.5);
    pen.arrow(block / 2 + 0.16, y + block * 0.3, 0, 0.35 + block * 0.6, "#a3e635");
    pen.arrow(-block / 2 - 0.16, y + block * 0.7, 0, -0.35 - block * 0.4, "#fb7185");
  },
  ubend(pen, { h1, h2, c1, c2, r1 = 0.3, r2 = 0.3 }) {
    bench(pen);
    pen.rect(-1.1, 0.2, 2.2, 0.24, { fill: c1, a: 0.85, stroke: GLASS, w: 3 }, 0.1);
    for (const [x, h, c, r] of [[-1.1, h1, c1, r1], [1.1, h2, c2, r2]] as const) {
      const w = Math.max(0.12, r * 2);
      vessel(pen, x, 0.35, w, 3.1, h * 2.7, c);
      pen.rect(x - w / 2, 0.35 + h * 2.7, w, 0.08, { fill: "#e2e8f0" }, 0.02);
    }
    pen.line([[-2, 0.35 + h1 * 2.7], [2, 0.35 + h1 * 2.7]], MUTED, 1.2, [0.08, 0.08]);
  },
  lever(pen, { l1, l2, s1, s2, tilt }) {
    bench(pen);
    pen.poly([[0, 1.4], [-0.45, 0], [0.45, 0]], { fill: "#64748b", stroke: INK, w: 1.5 });
    pen.turn(0, 1.45, -tilt, () => {
      pen.rect(-2.8, 1.4, 5.6, 0.12, { fill: "#c08a4b", stroke: "#6b4a1f", w: 1.5 }, 0.03);
      for (let n = -10; n <= 10; n++) pen.line([[n * 0.26, 1.52], [n * 0.26, n % 5 ? 1.46 : 1.42]], "#2b1d05", 1.2);
      for (const [x, s, c, name] of [[-l1 * 1.3, s1, "#3b82f6", "F₁"], [l2 * 1.3, s2, "#ef4444", "F₂"]] as const) {
        pen.rect(x - s / 2, 1.52, s, s, { fill: c, stroke: "#0b1405", w: 1 }, 0.04);
        pen.arrow(x, 2.45 + s, 0, -0.75, c);
        pen.text(name, x + 0.32, 2.2 + s, 0.26);
      }
    });
    pen.circle(0, 1.45, 0.07, { fill: INK });
  },
  pulley(pen, { s1, s2, a }, { t }) {
    const move = Math.sqrt(2 / Math.max(0.01, Math.abs(a)));
    const time = t % Math.min(5, move + 1);
    const d = clamp((Math.abs(a) * time * time) / 2) * Math.sign(a);
    bench(pen);
    stand(pen, -1.7, 3.85, 1.7);
    pen.line([[0, 3.85], [0, 3.35]], METAL, 5);
    const side = (x: number, s: number, dy: number, c: string, name: string) => {
      pen.line([[x, 3.35], [x, 1.75 + dy]], INK, 2);
      pen.rect(x - s / 2, 1.75 + dy - s, s, s, { fill: c, stroke: "#0b1405", w: 1 }, 0.04);
      pen.text(name, x, 1.75 + dy - s / 2, Math.min(0.26, s * 0.55), "#ffffff");
    };
    side(-0.45, s1, -d, "#dc2626", "m₁");
    side(0.45, s2, d, "#2563eb", "m₂");
    pen.circle(0, 3.35, 0.45, { fill: "#d1a24a", stroke: "#7c5a1a", w: 3 });
    pen.turn(0, 3.35, d / 0.45, () => pen.line([[-0.32, 3.35], [0.32, 3.35]], "#7c5a1a", 3));
  },
  bar(pen, { len, hot, pull }, { t }) {
    const w = len * 5;
    bench(pen);
    for (const x of [-2.4, -1.2, 0, 1.2]) pen.rect(x, 0, 0.18, 1.35, { fill: "#475569" }, 0.03);
    if (pull === undefined) for (const x of [-0.95, 0.35]) flame(pen, t, x, 0.12, hot * 0.75, "#ff9d2e");
    pen.rect(-2.6, 1.35, w, 0.36, { fill: mixHex("#7b8794", "#ff3b1f", hot), stroke: INK, w: 1.5 }, 0.05);
    pen.line([[-2.6 + w, 1.85], [-2.6 + w, 2.3]], "#facc15", 2.5);
    pen.line([[-2.6, 1.85], [-2.6, 2.3]], "#facc15", 2.5);
    pen.line([[-2.6, 2.1], [-2.6 + w, 2.1]], "#facc15", 1.5, [0.1, 0.08]);
    pen.text("L", -2.6 + w / 2, 2.32, 0.28, "#fde68a");
    if (pull !== undefined) {
      pen.arrow(-2.6 + w / 2, 3.35, 0, -Math.abs(pull) * 0.9 - 0.15, "#fb7185", 6);
      pen.text("F", -2.6 + w / 2 + 0.3, 3.1, 0.28, "#fda4af");
    }
  },
  pipe(pen, { r1, r2, v, color = "#38bdf8" }, clock) {
    const y = 1.9;
    const radius = (x: number) => {
      const s = clamp((Math.abs(x) - 0.5) / 0.7);
      return Math.max(0.03, r2 + (r1 - r2) * s * s * (3 - 2 * s));
    };
    const edge = Array.from({ length: 41 }, (_, n) => -3 + (n / 40) * 6);
    pen.poly([...edge.map((x): Pt => [x, y + radius(x)]), ...edge.toReversed().map((x): Pt => [x, y - radius(x)])], { fill: color, a: 0.25 });
    for (const s of [1, -1]) pen.line(edge.map((x) => [x, y + s * radius(x)]), GLASS, 4);
    // equal volumes pass every second, so the drops speed up exactly where the pipe narrows
    const volume = [0];
    for (let n = 1; n <= 60; n++) volume.push(volume[n - 1] + radius(-3 + (n / 60) * 6) ** 2);
    const phase = clock.phase(v * 0.15);
    for (let n = 0; n < 70; n++) {
      const u = ((seeded(n) + phase) % 1) * volume[60];
      let k = 1;
      while (k < 60 && volume[k] < u) k++;
      const x = -3 + ((k - 1 + (u - volume[k - 1]) / (volume[k] - volume[k - 1])) / 60) * 6;
      pen.circle(x, y + (seeded(n + 40) * 2 - 1) * radius(x) * 0.85, 0.045, { fill: color });
    }
    pen.arrow(-2.9, 3.2, 0.9, 0, INK);
    pen.text("v", -1.75, 3.2, 0.28);
  },
  gas(pen, { n, speed, vol, color, n2, color2 = "#f97316" }, clock) {
    const h = 0.35 + vol * 2.7;
    const phase = clock.phase(speed * 3);
    bench(pen);
    pen.rect(-1.3, 0.05, 2.6, h, { fill: "#ffffff", a: 0.05 });
    swarm(pen, phase, { n, color, x: 0, y: 0.05 + h / 2, hx: 1.2, hy: h / 2 - 0.1, size: 0.075 });
    if (n2) swarm(pen, phase, { n: n2, color: color2, x: 0, y: 0.05 + h / 2, hx: 1.18, hy: h / 2 - 0.12, size: 0.095, offset: 500 });
    pen.line([[-1.34, 3.7], [-1.34, 0.03], [1.34, 0.03], [1.34, 3.7]], GLASS, 5);
    pen.rect(-1.3, 0.05 + h, 2.6, 0.16, { fill: METAL, stroke: INK, w: 1.5 }, 0.03);
    pen.rect(-0.1, 0.21 + h, 0.2, Math.max(0.2, 3.75 - h), { fill: METAL }, 0.03);
  },
  beaker(pen, { level = 0.6, color, bubbles: k = 0, ppt = 0, pptColor = "#ffffff", temp, flame: fire, solid = 0, solidColor = "#cbd5e1" }, clock) {
    const lift = fire === undefined ? 0.02 : 1.35;
    bench(pen);
    if (fire !== undefined) {
      burner(pen, clock.t, fire * 0.62);
      pen.line([[-1.2, 0], [-1, lift], [1, lift], [1.2, 0]], METAL, 5);
    }
    const h = level * 1.8;
    vessel(pen, 0, lift, 1.9, 2.15, h, color);
    if (ppt > 0.01) pen.rect(-0.9, lift + 0.03, 1.8, ppt * 0.55, { fill: pptColor }, 0.06);
    if (solid > 0.01) for (const [x, r] of [[-0.45, 0.3], [0.1, 0.36], [0.55, 0.26]]) pen.turn(x, lift + r * solid, r * 3, () => pen.rect(x - r * solid, lift + 0.03, r * 2 * solid, r * 2 * solid, { fill: solidColor, stroke: "#334155", w: 1.5 }, 0.05));
    bubbles(pen, clock, k, 0, 0.88, lift + 0.08, lift + Math.max(0.12, h));
    for (let n = 1; n < 5; n++) pen.line([[-0.95, lift + n * 0.4], [-0.72, lift + n * 0.4]], GLASS, 1.5);
    if (temp !== undefined) thermometer(pen, 0.62, lift + 0.35, temp);
  },
  circuit(pen, { i, glow, parts }, clock) {
    const loop: Pt[] = [[-2.2, 0.8], [-2.2, 3], [2.2, 3], [2.2, 0.8], [-2.2, 0.8]];
    pen.line(loop, "#f59e0b", 5);
    flow(pen, loop, clock.phase(i * 0.35), 28, "#a5f3fc");
    pen.rect(-0.55, 0.55, 1.1, 0.5, { fill: "#1f2937", stroke: INK, w: 2 }, 0.07);
    pen.rect(0.3, 0.55, 0.25, 0.5, { fill: "#d1a24a" }, 0.05);
    pen.text("−", -0.36, 0.8, 0.3);
    pen.text("+", 0.13, 0.8, 0.3);
    pen.circle(0, 3, 0.44, { fill: "#14240a" });
    bulb(pen, 0, 3.1, glow);
    parts.slice(0, 2).forEach((text, n) => {
      const x = n ? 2.2 : -2.2;
      pen.rect(x - 0.17, 1.45, 0.34, 0.9, { fill: "#e8d3a7", stroke: "#5b431c", w: 1.5 }, 0.07);
      ["#7c2d12", "#111827", "#dc2626"].forEach((c, k) => pen.rect(x - 0.17, 1.62 + k * 0.2, 0.34, 0.09, { fill: c }));
      pen.tag(text, x + (n ? -0.95 : 0.95), 1.9);
    });
  },
  charges(pen, { q1, q2, d, f }) {
    const y = 2;
    const line = (x0: number, x1: number) => pen.line([[x0, 0.75], [x1, 0.75]], INK, 1.5, [0.1, 0.08]);
    line(-d / 2, d / 2);
    pen.text("r", 0, 0.95, 0.28);
    for (const [side, q] of [[-1, q1], [1, q2]] as const) {
      const r = q ? 0.22 + Math.abs(q) * 0.28 : 0.4;
      const x = (side * d) / 2;
      pen.line([[x, y - r], [x, 0.6]], MUTED, 1.5);
      if (q) for (let n = 1; n < 4; n++) pen.circle(x, y, r + n * 0.13, { stroke: q > 0 ? "#f87171" : "#60a5fa", w: 1.5, a: 0.5 - n * 0.12 });
      pen.circle(x, y, r, { fill: q > 0 ? "#ef4444" : q < 0 ? "#3b82f6" : "#94a3b8", stroke: "#0b1405", w: 1.5 });
      pen.text(q > 0 ? "+" : q < 0 ? "−" : side < 0 ? "m₁" : "m₂", x, y, 0.3, "#ffffff");
      // positive f pushes the bodies apart
      pen.arrow(x, y + r + 0.35, side * f * 1.2, 0, "#facc15", 5);
    }
  },
  coil(pen, { b, turns, magnet }, clock) {
    const y = 2;
    for (const r of [0.7, 1.1, 1.5]) for (const s of [1, -1]) pen.ellipse(0, y + s * r * 0.55, 1.3 + r * 0.35, r * 0.55, { stroke: "#67e8f9", w: 1 + b * 3, a: 0.15 + b * 0.7 });
    const count = Math.round(turns);
    const xs = Array.from({ length: count }, (_, n) => -1.2 + ((n + 0.5) / count) * 2.4);
    const lean = Math.min(0.18, 1.2 / count);
    for (const x of xs) pen.line([[x + lean, y - 0.6], [x + lean * 1.6, y], [x + lean, y + 0.6]], "#7c3f10", 3);
    const at = magnet ? Math.sin(clock.phase(magnet)) * 1.1 : 0;
    if (magnet) {
      pen.rect(at - 0.8, y - 0.22, 0.8, 0.44, { fill: "#dc2626" }, 0.03);
      pen.rect(at, y - 0.22, 0.8, 0.44, { fill: "#2563eb" }, 0.03);
      pen.text("N", at - 0.4, y, 0.28, "#ffffff");
      pen.text("S", at + 0.4, y, 0.28, "#ffffff");
    } else pen.rect(-1.45, y - 0.14, 2.9, 0.28, { fill: "#6b7280", stroke: METAL, w: 1.5 }, 0.05);
    for (const x of xs) pen.line([[x + lean, y + 0.6], [x - lean * 0.6, y], [x, y - 0.6]], "#f59e0b", 4);
  },
  wave(pen, { A, lam, f, color = "#38bdf8", standing }, clock) {
    const phase = clock.phase(f * TAU);
    const y = 2;
    pen.line([[-3, y], [3, y]], MUTED, 1.5, [0.1, 0.08]);
    for (const x of [-3, 3]) pen.rect(x - 0.06, 0.2, 0.12, 3.6, { fill: "#64748b" }, 0.03);
    bench(pen);
    pen.line(Array.from({ length: 121 }, (_, n) => {
      const x = -2.94 + (n / 120) * 5.88;
      return [x, y + (standing ? Math.sin(((x + 2.94) / 5.88) * Math.PI) * Math.cos(phase) : Math.sin((TAU / lam) * x - phase)) * A];
    }), color, 6);
    if (!standing && lam < 5) {
      pen.arrow(-lam / 2 + 0.01, y - A - 0.35, lam - 0.02, 0, "#facc15", 2.5);
      pen.text("λ", 0, y - A - 0.6, 0.28, "#fde68a");
    }
  },
  ray(pen, { a1, a2, mirror }) {
    const y = 2;
    const [p, q] = [a1 * RAD, (a2 ?? 0) * RAD];
    const L = 1.75;
    const inside = a2 === null; // light travels in the dense medium and cannot get out
    const from: Pt = [-Math.sin(p) * L, (inside ? -1 : 1) * Math.cos(p) * L];
    const to: Pt = mirror ? [Math.sin(q) * L, Math.cos(q) * L] : inside ? [Math.sin(p) * L, -Math.cos(p) * L] : [Math.sin(q) * L, -Math.cos(q) * L];
    if (mirror) {
      pen.rect(-2.6, y - 0.14, 5.2, 0.14, { fill: "#cbd5e1" });
      for (let n = 0; n < 26; n++) pen.line([[-2.6 + n * 0.2, y - 0.3], [-2.45 + n * 0.2, y - 0.14]], METAL, 1.5);
    } else pen.rect(-2.6, 0.1, 5.2, y - 0.1, { fill: "#38bdf8", a: 0.28 });
    pen.line([[0, 0.15], [0, 3.85]], INK, 1.5, [0.1, 0.08]);
    pen.line([[from[0], y + from[1]], [0, y]], "#f87171", 6);
    pen.arrow(from[0], y + from[1], -from[0] * 0.55, -from[1] * 0.55, "#f87171", 6);
    pen.arrow(0, y, to[0], to[1], "#fbbf24", 6);
    pen.tag(`${Math.round(a1 * 10) / 10}°`, from[0] * 0.4 - 0.55, y + from[1] * 0.75);
    pen.tag(`${Math.round((a2 ?? a1) * 10) / 10}°`, to[0] * 0.4 + 0.6, y + to[1] * 0.75);
  },
  slits(pen, { nm, gap }) {
    const color = spectral(nm);
    pen.rect(-3, 1.55, 0.8, 0.4, { fill: "#475569", stroke: INK, w: 1.5 }, 0.06);
    pen.line([[-2.2, 1.75], [-0.9, 1.75]], color, 5);
    pen.rect(-0.92, 0.4, 0.12, 1.25, { fill: "#cbd5e1" });
    pen.rect(-0.92, 1.7, 0.12, 0.1, { fill: "#cbd5e1" });
    pen.rect(-0.92, 1.85, 0.12, 1.25, { fill: "#cbd5e1" });
    for (let n = -3; n <= 3; n++) pen.line([[-0.78, 1.75], [2.3, 1.75 + clamp(n * gap, -1.3, 1.3)]], color, 2, undefined, 0.75 - Math.abs(n) * 0.17);
    pen.rect(2.3, 0.4, 0.14, 2.7, { fill: "#0b1405", stroke: INK, w: 1 });
    // fringes on the screen, and the same screen seen from the front
    const cells = 96;
    for (let n = 0; n < cells; n++) {
      const pos = ((n + 0.5) / cells - 0.5) * 2.7;
      const a = Math.cos((Math.PI * pos) / gap) ** 2 * Math.exp(-((pos / 1.1) ** 2));
      pen.rect(2.3, 1.75 + pos - 0.014, 0.14, 0.03, { fill: color, a });
      pen.rect(pos * 1.4 - 0.02, 3.4, 0.042, 0.5, { fill: color, a });
    }
    pen.rect(-1.9, 3.4, 3.8, 0.5, { stroke: INK, w: 1.5 });
  },
  decay(pen, { frac, c1, c2 }) {
    const live = Math.round(clamp(frac) * NUCLEI);
    ORDER.forEach((slot, rank) => pen.circle(-2.45 + (slot % 15) * 0.35, 0.65 + Math.floor(slot / 15) * 0.38, 0.145, { fill: rank < live ? c1 : c2, stroke: "#0b1405", w: 1 }));
    pen.text(`${Math.round(clamp(frac) * 100)}%`, 0, 3.75, 0.3);
  },
  optic(pen, { f, d }) {
    const y = 2;
    const h = 0.8;
    const image = Math.abs(d - f) < 0.02 ? null : (f * d) / (d - f);
    const hi = image === null ? 0 : (-image / d) * h;
    const w = 0.14 + 0.2 / f;
    pen.line([[-3.1, y], [3.1, y]], INK, 1.5);
    pen.curve([0, y + 1.3], [[[w, y + 0.6], [w, y - 0.6], [0, y - 1.3]], [[-w, y - 0.6], [-w, y + 0.6], [0, y + 1.3]]], { fill: "#bae6fd", a: 0.45, stroke: GLASS, w: 2 });
    for (const x of [-f, f]) {
      pen.circle(x, y, 0.06, { fill: "#facc15" });
      pen.text("F", x, y - 0.25, 0.24, "#fde68a");
    }
    candle(pen, -d, y, h);
    if (image !== null && Math.abs(image) < 3.1 && Math.abs(hi) < 1.75) {
      const virtual = image < 0;
      candle(pen, image, y, hi, true);
      const dash: Pt | undefined = virtual ? [0.1, 0.08] : undefined;
      pen.line([[-d, y + h], [0, y + h]], "#f87171", 2.5);
      pen.line([[0, y + h], [image, y + hi]], "#f87171", 2.5, dash);
      pen.line([[-d, y + h], [image, y + hi]], "#fbbf24", 2.5, dash);
    }
  },
  titr(pen, { used, color, level }, { t }) {
    bench(pen);
    stand(pen, -1.6, 3.8, 1.5);
    vessel(pen, 0, 2.15, 0.3, 1.75, clamp(1 - used) * 1.65, "#a5b4fc");
    pen.poly([[-0.15, 2.15], [0.15, 2.15], [0.03, 1.9], [-0.03, 1.9]], { fill: GLASS });
    pen.rect(-0.22, 2.08, 0.44, 0.09, { fill: "#dc2626" }, 0.03);
    const u = (t * 1.4) % 1;
    pen.circle(0, 1.85 - u * u * 1.1, 0.05, { fill: "#a5b4fc" });
    const y = 0.05 + clamp(level) * 0.75;
    const half = (at: number) => 0.95 - (at / 1.15) * 0.75;
    pen.poly([[-0.95, 0.04], [0.95, 0.04], [half(y), y], [-half(y), y]], { fill: color, a: 0.9 });
    pen.line([[-0.2, 1.6], [-0.2, 1.15], [-0.97, 0.04], [0.97, 0.04], [0.2, 1.15], [0.2, 1.6]], GLASS, 4);
  },
  atom(pen, { shells, core }, clock) {
    const c: Pt = [0, 1.95];
    const last = shells.length;
    shells.forEach((count, s) => {
      const r = 0.45 + ((s + 1) / Math.max(4, last)) * 1.45;
      pen.circle(...c, r, { stroke: MUTED, w: 1.8 });
      const turn = clock.phase(1.2 / (s + 1), `s${s}`);
      for (let n = 0; n < count; n++) {
        const a = turn + (n / count) * TAU;
        pen.circle(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, 0.075, { fill: s === last - 1 ? "#facc15" : "#38bdf8" });
      }
    });
    for (let n = 0; n < 12; n++) pen.circle(c[0] + (seeded(n) - 0.5) * 0.36, c[1] + (seeded(n + 20) - 0.5) * 0.36, 0.11, { fill: n % 2 ? core : METAL, stroke: "#0b1405", w: 0.8 });
  },
  mol(pen, { name }, clock) {
    const { atoms, bonds } = flatMol(name);
    drawMolecule(pen, atoms, bonds, [0, 2.15], 1, clock.phase(0.5), 0.25);
    pen.tag(name.replace(/\d/g, (d) => DIGITS[Number(d)]), 0, 0.2, 0.28);
  },
  cell(pen, { i, left, right, sol, dep = 0, gas = 0 }, clock) {
    bench(pen);
    vessel(pen, 0, 0.03, 2.8, 2.1, 1.6, sol);
    const w = 0.18 + dep * 0.3;
    pen.rect(-0.8 - w / 2, 0.3, w, 2.3, { fill: left, stroke: INK, w: 1.5 }, 0.03);
    pen.rect(0.71, 0.3, 0.18, 2.3, { fill: right, stroke: INK, w: 1.5 }, 0.03);
    const wire: Pt[] = [[0.8, 2.6], [0.8, 3.3], [-0.8, 3.3], [-0.8, 2.6]];
    pen.line(wire, "#ef4444", 4);
    flow(pen, wire, clock.phase(i * 0.5), 14, "#a5f3fc", 0.05);
    pen.circle(0, 3.3, 0.4, { fill: "#14240a" });
    bulb(pen, 0, 3.4, i * 0.7);
    if (gas) {
      bubbles(pen, clock, gas, -0.8, 0.3, 0.3, 1.6);
      bubbles(pen, clock, gas / 2, 0.8, 0.3, 0.3, 1.6);
    }
    pen.tag("−", -1.75, 2.45, 0.3);
    pen.tag("+", 1.75, 2.45, 0.3);
  },
  flame(pen, { color, size }, { t }) {
    bench(pen);
    pen.turn(0, 0, 0, () => burner(pen, t, size * 1.25, color), 1.6);
    pen.line([[0.05, 1.75], [1.3, 1.95]], METAL, 3);
    pen.line([[1.3, 1.95], [2.4, 2.13]], "#9a3412", 9);
    pen.circle(0.05, 1.75, 0.07, { fill: color, stroke: INK, w: 1 });
  },
  tubes(pen, { levels, colors, bubbles: k }, clock) {
    levels.forEach((level, n) => {
      const x = (n - (levels.length - 1) / 2) * 1.2;
      const [r, y] = [0.27, 0.25];
      const top = y + Math.max(0.3, level * 2.4);
      pen.rect(x - r, y, r * 2, top - y, { fill: colors[n], a: 0.9 }, r);
      pen.rect(x - r, top - 0.15, r * 2, 0.15, { fill: colors[n], a: 0.9 });
      if (n === 1 && k) bubbles(pen, clock, k * 0.5, x, 0.22, y + 0.1, top);
      pen.line([[x - r, 3], [x - r, y + r], [x - r * 0.72, y + r * 0.3], [x, y], [x + r * 0.72, y + r * 0.3], [x + r, y + r], [x + r, 3]], GLASS, 3.5);
      pen.text(String(n + 1), x, 3.3, 0.26);
    });
    for (const y of [0.05, 1.3]) pen.rect(-2, y, 4, 0.14, { fill: "#c08a4b", stroke: "#6b4a1f", w: 1.5 }, 0.03);
    for (const x of [-2, 1.86]) pen.rect(x, 0, 0.14, 1.5, { fill: "#9a6a35" }, 0.02);
  },
  dish(pen, { groups, speed = 0.4, size = 0.1 }, clock) {
    pen.circle(0, 1.95, 1.9, { fill: "#f4ecd2", a: 0.14 });
    pen.circle(0, 1.95, 1.9, { stroke: GLASS, w: 5 });
    pen.circle(0, 1.95, 1.8, { stroke: GLASS, w: 1.2, a: 0.6 });
    const phase = clock.phase(speed * 2);
    groups.forEach((g, k) => swarm(pen, phase, { n: g.n, color: g.color, x: 0, y: 1.95, hx: 1.72 - size, hy: 1.72 - size, size, offset: k * 311, round: true }));
  },
  membrane(pen, { inn, out, size, flow: rate }, clock) {
    const [cx, cy] = [0, 1.95];
    const r = size * 1.35 * (1 + Math.sin(clock.t * 2) * 0.012);
    const phase = clock.phase(rate * 2 + 0.3);
    pen.rect(-3, 0.1, 6, 3.7, { fill: "#38bdf8", a: 0.1 }, 0.12);
    swarm(pen, phase, {
      n: out, color: "#38bdf8", x: 0, y: cy, hx: 2.85, hy: 1.7, size: 0.065, offset: 700,
      // the solution stays outside the cell
      keep: (x, y) => {
        const d = Math.hypot(x - cx, y - cy) || 1;
        const k = Math.max(1, (r + 0.15) / d);
        return [cx + (x - cx) * k, clamp(cy + (y - cy) * k, 0.2, 3.7)];
      },
    });
    pen.circle(cx, cy, r, { fill: "#fb7185", a: 0.28 });
    pen.circle(cx, cy, r, { stroke: "#fda4af", w: 5 });
    pen.circle(cx + r * 0.25, cy + r * 0.1, r * 0.3, { fill: "#a21caf" });
    swarm(pen, phase, { n: inn, color: "#facc15", x: cx, y: cy, hx: r * 0.8, hy: r * 0.8, size: 0.055, round: true });
  },
  heart(pen, { bpm, size }, clock) {
    const phase = clock.phase(bpm / 60);
    const beat = Math.exp(-((((phase % 1) - 0.38) / 0.09) ** 2));
    const [x, y] = [-1.55, 2.05];
    pen.turn(x, y, -0.12, () => {
      pen.rect(x - 0.05, y + 0.5, 0.32, 1.15, { fill: "#ef4444" }, 0.12);
      pen.rect(x - 0.55, y + 0.4, 0.28, 1.15, { fill: "#2563eb" }, 0.12);
      pen.curve([x, y - 1.35], [
        [[x - 0.4, y - 0.95], [x - 1.3, y - 0.35], [x - 1.3, y + 0.35]], [[x - 1.3, y + 1.15], [x - 0.35, y + 1.2], [x, y + 0.6]],
        [[x + 0.35, y + 1.2], [x + 1.3, y + 1.15], [x + 1.3, y + 0.35]], [[x + 1.3, y - 0.35], [x + 0.4, y - 0.95], [x, y - 1.35]],
      ], { fill: "#dc2626", stroke: "#7f1d1d", w: 3 });
      pen.line([[x + 0.1, y + 0.45], [x - 0.15, y - 0.1], [x + 0.15, y - 0.8]], "#fca5a5", 2.5);
    }, size * (1 - beat * 0.12));
    pen.rect(0.15, 1.1, 2.95, 1.9, { fill: "#050a02", stroke: MUTED, w: 2 }, 0.1);
    const g = (u: number, c: number, w: number, a: number) => a * Math.exp(-(((u - c) / w) ** 2));
    const ecg = (u: number) => g(u, 0.18, 0.035, 0.12) + g(u, 0.3, 0.012, -0.15) + g(u, 0.33, 0.014, 1) + g(u, 0.365, 0.014, -0.28) + g(u, 0.58, 0.055, 0.24);
    pen.line(Array.from({ length: 281 }, (_, n) => {
      const v = phase - (1 - n / 280) * 3;
      return [0.25 + (n / 280) * 2.75, 1.7 + ecg(((v % 1) + 1) % 1) * 0.95];
    }), "#4ade80", 2.5);
    pen.text(`♥ ${Math.round(bpm)}`, 1.62, 3.3, 0.3, "#fca5a5");
  },
  lungs(pen, { rate, vol }, clock) {
    const k = (1 - Math.cos(clock.phase((rate / 60) * TAU))) / 2;
    pen.line([[0, 3.8], [0, 2.7]], "#fecdd3", 24);
    for (let n = 0; n < 6; n++) pen.line([[-0.12, 2.85 + n * 0.17], [0.12, 2.85 + n * 0.17]], "#e11d48", 2, undefined, 0.5);
    for (const s of [-1, 1]) {
      const [rx, ry] = [0.68 + k * vol * 0.28, 1.05 + k * vol * 0.35];
      const x = s * 1.02;
      pen.line([[0, 2.72], [x * 0.8, 2.3]], "#fecdd3", 12);
      pen.ellipse(x, 1.7, rx, ry, { fill: "#fb7185", stroke: "#9f1239", w: 3 }, s * 0.14);
      for (const [dx, dy] of [[0.25, 0.35], [-0.2, 0.2], [0.2, -0.35], [-0.2, -0.5]]) pen.line([[x * 0.8, 2.25], [x, 1.8], [x + dx * rx, 1.7 + dy * ry]], "#fecdd3", 2.5);
    }
    const y = 0.62 - k * vol * 0.35;
    pen.curve([-2, 0.15], [[[-1.2, y + 0.25], [1.2, y + 0.25], [2, 0.15]]], { stroke: "#be123c", w: 9 });
    pen.arrow(0.5, k > 0.5 ? 3.2 : 3.75, 0, k > 0.5 ? 0.5 : -0.5, "#7dd3fc");
  },
  nerve(pen, { speed, glow, myelin }, clock) {
    const y = 2;
    const cx = -2.2;
    for (let n = 0; n < 7; n++) {
      const a = 1.1 + (n / 6) * 4.1;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      pen.poly([[cx + c * 0.4 - s * 0.14, y + s * 0.4 + c * 0.14], [cx + c * 0.4 + s * 0.14, y + s * 0.4 - c * 0.14], [cx + c * 0.98, y + s * 0.98]], { fill: "#fbbf24" });
    }
    pen.rect(-1.9, y - 0.12, 4.7, 0.24, { fill: "#fcd34d" }, 0.1);
    pen.circle(cx, y, 0.55, { fill: "#fbbf24", stroke: "#92400e", w: 2 });
    pen.circle(cx, y, 0.24, { fill: "#7c3aed" });
    if (myelin) for (let n = 0; n < 5; n++) pen.rect(-1.5 + n * 0.82, y - 0.26, 0.68, 0.52, { fill: "#e0f2fe", stroke: "#0369a1", w: 2 }, 0.2);
    for (const dy of [-0.45, 0, 0.45]) {
      pen.line([[2.7, y], [2.95, y + dy]], "#fcd34d", 5);
      pen.circle(2.98, y + dy, 0.13, { fill: "#f97316" });
    }
    const u = clock.phase(speed * 0.25) % 1;
    // with myelin the pulse jumps from gap to gap
    const x = myelin ? -1.57 + Math.floor(u * 6) * 0.82 : -1.8 + u * 4.5;
    for (const r of [2.2, 1.5, 1]) pen.circle(x, y, (0.16 + glow * 0.12) * r, { fill: "#67e8f9", a: r === 1 ? 1 : 0.25 });
  },
  plant(pen, { h, leaves, color = "#22c55e", lamp = 0.5 }, { t }) {
    bench(pen);
    pen.poly([[2.05, 3.2], [2.45, 3.45], [-0.8, 0.9], [-1.4, 2.6]], { fill: "#fde68a", a: lamp * 0.22 });
    const height = 0.25 + h * 2.5;
    const sway = Math.sin(t * 0.9) * 0.02;
    pen.turn(-0.5, 0.8, sway, () => {
      pen.line([[-0.5, 0.75], [-0.5, 0.8 + height]], "#4d7c0f", 7);
      const count = Math.round(leaves);
      for (let n = 0; n < count; n++) {
        const side = n % 2 ? 1 : -1;
        const y = 0.8 + height * (0.18 + (n / Math.max(1, count)) * 0.8);
        const size = (0.35 + 0.3 * (1 - n / Math.max(1, count))) * Math.min(1, 0.4 + height / 2.6);
        pen.curve([-0.5, y], [[[-0.5 + side * size * 0.3, y + size * 0.55], [-0.5 + side * size * 1.1, y + size * 0.5], [-0.5 + side * size * 1.5, y + size * 0.3]], [[-0.5 + side * size * 1.1, y - size * 0.05], [-0.5 + side * size * 0.4, y - size * 0.1], [-0.5, y]]], { fill: color, stroke: "#14532d", w: 1.5 });
      }
    });
    pen.poly([[-1.15, 0.8], [0.15, 0.8], [-0.02, 0.02], [-0.98, 0.02]], { fill: "#b45309", stroke: "#7c2d12", w: 2 });
    pen.rect(-1.22, 0.72, 1.44, 0.16, { fill: "#c2611a" }, 0.03);
    pen.line([[2.6, 0.05], [2.6, 3.5], [2.3, 3.6]], METAL, 5);
    pen.rect(2.25, 0, 0.7, 0.1, { fill: "#64748b" }, 0.03);
    pen.circle(2.2, 3.25, 0.17, { fill: mixHex("#6b6440", "#fff2b0", lamp) });
    pen.poly([[1.95, 3.35], [2.42, 3.05], [2.55, 3.55], [2.25, 3.72]], { fill: "#475569", stroke: INK, w: 1.5 });
  },
  helix(pen, { n, gc }, clock) {
    const count = Math.max(1, Math.round(n));
    const step = Math.min(0.42, 5.6 / count);
    const turn = clock.phase(0.5);
    const order = Array.from({ length: count }, (_, k) => k).sort((a, b) => seeded(a) - seeded(b));
    const strong = new Set(order.slice(0, Math.round(gc * count)));
    const pairs = Array.from({ length: count }, (_, k) => {
      const a = turn + (k * TAU) / 10.5;
      return { k, x: (k - (count - 1) / 2) * step, dy: Math.cos(a) * 1.1, z: Math.sin(a) };
    });
    for (const s of [-1, 1]) pen.line(pairs.map((p) => [p.x, 1.95 + s * p.dy]), s < 0 ? "#a3e635" : INK, 4);
    for (const { k, x, dy, z } of pairs) {
      const [c1, c2] = strong.has(k) ? ["#22c55e", "#facc15"] : ["#ef4444", "#3b82f6"];
      pen.line([[x, 1.95 - dy], [x, 1.95]], c1, 5, undefined, 0.75 + z * 0.25);
      pen.line([[x, 1.95], [x, 1.95 + dy]], c2, 5, undefined, 0.75 + z * 0.25);
      pen.circle(x, 1.95 - dy, 0.1 - z * 0.025, { fill: "#a3e635" });
      pen.circle(x, 1.95 + dy, 0.1 + z * 0.025, { fill: "#f8fafc" });
    }
  },
  grid(pen, { cells, cols }) {
    const rows = Math.ceil(cells.length / cols);
    const s = Math.min(0.95, 3.6 / Math.max(rows, cols * 0.62));
    pen.rect((-cols * s) / 2 - 0.1, 1.95 - (rows * s) / 2 - 0.1, cols * s + 0.2, rows * s + 0.2, { fill: "#0b1405", stroke: MUTED, w: 2 }, 0.1);
    cells.forEach((c, n) => pen.circle(((n % cols) - (cols - 1) / 2) * s, 1.95 + ((rows - 1) / 2 - Math.floor(n / cols)) * s, s * 0.38, { fill: c, stroke: "#ffffff", w: 1.2 }));
  },
  pyramid(pen, { w, colors }) {
    bench(pen);
    w.forEach((x, n) => {
      const half = Math.max(0.08, x * 2.7);
      pen.rect(-half, 0.06 + n * 0.92, half * 2, 0.82, { fill: colors[n], stroke: "#0b1405", w: 1.5 }, 0.05);
    });
  },
  bars(pen, { v, colors, labels }) {
    bench(pen);
    for (let n = 1; n <= 4; n++) pen.line([[-2.9, n * 0.75], [2.9, n * 0.75]], MUTED, 1, undefined, 0.35);
    v.forEach((x, n) => {
      const cx = (n - (v.length - 1) / 2) * 1.35;
      const h = clamp(x) * 3;
      pen.rect(cx - 0.4, 0, 0.8, Math.max(0.03, h), { fill: colors[n] }, 0.05);
      pen.text(labels[n], cx, Math.max(0.03, h) + 0.25, 0.27);
    });
  },
  scope(pen, { size, light, color = "#22c55e" }) {
    bench(pen);
    pen.rect(-3, 0, 1.7, 0.18, { fill: "#64748b" }, 0.05);
    pen.line([[-2.75, 0.15], [-2.8, 1.3], [-2.3, 2.1]], "#64748b", 16);
    pen.rect(-2.75, 0.85, 1.3, 0.12, { fill: METAL }, 0.03);
    pen.turn(-2, 1.9, 0.35, () => {
      pen.rect(-2.2, 1.25, 0.4, 1.7, { fill: "#cbd5e1", stroke: "#475569", w: 2 }, 0.05);
      pen.rect(-2.1, 1, 0.2, 0.28, { fill: "#475569" }, 0.02);
      pen.rect(-2.27, 2.95, 0.54, 0.18, { fill: "#1f2937", stroke: INK, w: 1.5 }, 0.04);
    });
    const [x, y] = [1.15, 1.95];
    pen.circle(x, y, 1.75, { fill: mixHex("#1f2937", "#f7fbe9", light), stroke: "#475569", w: 9 });
    pen.ellipse(x, y, size * 1.5, size * 1.2, { fill: color, a: 0.55 });
    pen.ellipse(x, y, size * 1.5, size * 1.2, { stroke: "#14532d", w: 3 });
    pen.circle(x + size * 0.35, y + size * 0.12, size * 0.38, { fill: "#6d28d9" });
  },
  eye(pen, { pupil, light }) {
    const y = 1.95;
    const lids: [Pt, Pt, Pt][] = [[[-1.4, y + 1.75], [1.4, y + 1.75], [2.6, y]], [[1.4, y - 1.6], [-1.4, y - 1.6], [-2.6, y]]];
    for (const r of [2.6, 2.1]) pen.circle(0, y, r * 0.75, { fill: "#fde68a", a: light * 0.12 });
    pen.curve([-2.6, y], lids, { fill: "#f8fafc", stroke: "#92623a", w: 6 });
    pen.circle(0, y, 1.12, { fill: "#3f8f5b", stroke: "#14532d", w: 3 });
    for (let n = 0; n < 32; n++) {
      const a = (n / 32) * TAU;
      pen.line([[Math.cos(a) * 1.05, y + Math.sin(a) * 1.05], [Math.cos(a) * pupil, y + Math.sin(a) * pupil]], "#1f5f38", 1.5, undefined, 0.6);
    }
    pen.circle(0, y, pupil, { fill: "#050a02" });
    pen.circle(-0.35, y + 0.4, 0.16, { fill: "#ffffff", a: 0.9 });
  },
  arm(pen, { ang, load }, { t }) {
    const [x, y] = [-1.1, 1.2];
    const a = (90 - ang) * RAD + Math.sin(t * 1.5) * 0.05;
    const hand: Pt = [x + Math.cos(a) * 2.3, y + Math.sin(a) * 2.3];
    pen.line([[x, y], [x, y + 2.5]], "#f5f0e1", 22);
    pen.ellipse(x + 0.27, y + 1.35, 0.2 + load * 0.12, 0.75, { fill: "#dc2626", stroke: "#7f1d1d", w: 2 });
    pen.line([[x + 0.25, y + 0.65], [x + Math.cos(a) * 0.45, y + Math.sin(a) * 0.45 + 0.08]], "#fecaca", 4);
    pen.line([[x, y], hand], "#f5f0e1", 20);
    pen.circle(x, y, 0.23, { fill: "#e7dfc8", stroke: "#8b7a4e", w: 2 });
    const s = 0.22 + load * 0.32;
    pen.rect(hand[0] - 0.42, hand[1] - 0.05, 0.84, 0.1, { fill: METAL }, 0.03);
    for (const d of [-0.42, 0.3]) pen.rect(hand[0] + d, hand[1] - s, 0.12 + load * 0.08, s * 2, { fill: "#1f2937", stroke: INK, w: 1.5 }, 0.04);
    pen.arrow(hand[0], hand[1] - s - 0.05, 0, -0.35 - load * 0.35, "#fb7185", 5);
    pen.text("P", hand[0] + 0.28, hand[1] - s - 0.35, 0.26, "#fda4af");
  },
};

/** Kinds whose picture only changes with the sliders; they need no frames in between. */
export const STILL = new Set<SceneKind>(["ubend", "lever", "charges", "ray", "slits", "decay", "optic", "grid", "pyramid", "bars", "scope", "eye"]);

const NUCLEI = 120;
/** A fixed shuffle, so the decay looks random but never jumps. */
const ORDER = Array.from({ length: NUCLEI }, (_, n) => n).sort((a, b) => seeded(a) - seeded(b));

/** Approximate screen colour of visible light. */
function spectral(nm: number) {
  const stops: [number, string][] = [[380, "#7c1fd1"], [440, "#3a3cff"], [490, "#00c8ff"], [530, "#1eff3c"], [580, "#fff01f"], [620, "#ff8a00"], [660, "#ff2a1a"], [750, "#b30000"]];
  const k = Math.max(1, stops.findIndex(([x]) => x >= nm));
  const [[x0, a], [x1, b]] = [stops[k - 1], stops[k]];
  return mixHex(a, b, (nm - x0) / (x1 - x0));
}
