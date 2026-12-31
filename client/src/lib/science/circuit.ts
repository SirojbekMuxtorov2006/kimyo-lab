/** DC circuit on a grid, solved by nodal analysis. */
export type PartKind = "wire" | "battery" | "resistor" | "lamp" | "switch" | "ammeter" | "voltmeter";

export interface Part {
  id: string;
  kind: PartKind;
  /** Grid nodes. A battery's + terminal is `b`. */
  a: number;
  b: number;
  /** Volts for a battery, ohms for a resistor or lamp. */
  value: number;
  closed?: boolean;
}

export interface Reading {
  /** Potential difference from a to b, volts. */
  voltage: number;
  /** Current from a to b, amperes. */
  current: number;
}

export const BATTERY_RESISTANCE = 0.5;
export const SHORT_CURRENT = 5;
const CONDUCTOR = 0.001;
const VOLTMETER = 1e7;

function resistance(p: Part): number | null {
  if (p.kind === "switch") return p.closed ? CONDUCTOR : null;
  if (p.kind === "wire" || p.kind === "ammeter") return CONDUCTOR;
  if (p.kind === "voltmeter") return VOLTMETER;
  if (p.kind === "battery") return BATTERY_RESISTANCE;
  return Math.max(p.value, CONDUCTOR);
}

function gauss(m: number[][], v: number[]): number[] {
  const n = v.length;
  for (let col = 0; col < n; col++) {
    let best = col;
    for (let row = col + 1; row < n; row++) if (Math.abs(m[row][col]) > Math.abs(m[best][col])) best = row;
    [m[col], m[best]] = [m[best], m[col]];
    [v[col], v[best]] = [v[best], v[col]];
    for (let row = col + 1; row < n; row++) {
      const f = m[row][col] / m[col][col];
      if (!f) continue;
      for (let k = col; k < n; k++) m[row][k] -= f * m[col][k];
      v[row] -= f * v[col];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let row = n - 1; row >= 0; row--) {
    let sum = v[row];
    for (let k = row + 1; k < n; k++) sum -= m[row][k] * x[k];
    x[row] = sum / m[row][row];
  }
  return x;
}

export function solveCircuit(parts: Part[]): { readings: Record<string, Reading>; short: boolean } {
  const nodes = [...new Set(parts.flatMap((p) => [p.a, p.b]))];
  const at = new Map(nodes.map((node, i) => [node, i]));
  // a tiny leak to ground keeps disconnected pieces solvable
  const g = nodes.map((_, i) => nodes.map((__, j) => (i === j ? 1e-9 : 0)));
  const source = nodes.map(() => 0);
  for (const p of parts) {
    const r = resistance(p);
    if (r === null) continue;
    const a = at.get(p.a)!;
    const b = at.get(p.b)!;
    g[a][a] += 1 / r;
    g[b][b] += 1 / r;
    g[a][b] -= 1 / r;
    g[b][a] -= 1 / r;
    if (p.kind === "battery") {
      source[b] += p.value / r;
      source[a] -= p.value / r;
    }
  }
  const potential = gauss(g, source);
  const readings: Record<string, Reading> = {};
  let short = false;
  for (const p of parts) {
    const r = resistance(p);
    const voltage = potential[at.get(p.a)!] - potential[at.get(p.b)!];
    const current = r === null ? 0 : (voltage + (p.kind === "battery" ? p.value : 0)) / r;
    readings[p.id] = { voltage, current };
    if (p.kind === "battery" && Math.abs(current) > SHORT_CURRENT) short = true;
  }
  return { readings, short };
}
