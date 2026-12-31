import type { L } from "@/lib/science/i18n";

export type Vals = Record<string, number>;

/** What each scene needs. Values are already normalised to scene units by the experiment. */
export interface SceneParams {
  track: { v: number; a?: number; size?: number; arrow?: number; color?: string };
  fall: { h: number; time: number; size?: number; color?: string };
  proj: { v: number; ang: number; g: number; range: number };
  spring: { x: number; w: number; amp: number; size?: number };
  orbit: { r: number; w: number; core: string; body: string; coreSize?: number; n?: number; size?: number };
  tank: { level: number; block: number; sub: number; color?: string; blockColor?: string };
  ubend: { h1: number; h2: number; c1: string; c2: string; r1?: number; r2?: number };
  lever: { l1: number; l2: number; s1: number; s2: number; tilt: number };
  gas: { n: number; speed: number; vol: number; color: string; n2?: number; color2?: string };
  beaker: {
    level?: number; color: string; bubbles?: number; ppt?: number; pptColor?: string;
    temp?: number; flame?: number; solid?: number; solidColor?: string;
  };
  circuit: { i: number; glow: number; parts: string[] };
  charges: { q1: number; q2: number; d: number; f: number };
  coil: { b: number; turns: number; magnet?: number };
  wave: { A: number; lam: number; f: number; color?: string; standing?: boolean };
  ray: { a1: number; a2: number | null; mirror?: boolean };
  slits: { nm: number; gap: number };
  decay: { frac: number; c1: string; c2: string };
  pulley: { s1: number; s2: number; a: number };
  bar: { len: number; hot: number; pull?: number };
  optic: { f: number; d: number };
  pipe: { r1: number; r2: number; v: number; color?: string };
  titr: { used: number; color: string; level: number };
  atom: { shells: number[]; core: string };
  mol: { name: MolName };
  cell: { i: number; left: string; right: string; sol: string; dep?: number; gas?: number };
  flame: { color: string; size: number };
  tubes: { levels: number[]; colors: string[]; bubbles?: number };
  dish: { groups: { n: number; color: string }[]; speed?: number; size?: number };
  membrane: { inn: number; out: number; size: number; flow: number };
  heart: { bpm: number; size: number };
  lungs: { rate: number; vol: number };
  nerve: { speed: number; glow: number; myelin?: boolean };
  plant: { h: number; leaves: number; color?: string; lamp?: number };
  helix: { n: number; gc: number };
  grid: { cells: string[]; cols: number };
  pyramid: { w: number[]; colors: string[] };
  bars: { v: number[]; colors: string[]; labels: string[] };
  scope: { size: number; light: number; color?: string };
  eye: { pupil: number; light: number };
  arm: { ang: number; load: number };
}
export type SceneKind = keyof SceneParams;
export type MolName = "H2O" | "CO2" | "CH4" | "NH3" | "C2H4" | "C2H2" | "C6H6" | "C2H5OH" | "NaCl" | "CH3COOH" | "O2";
export type Scene = { [K in SceneKind]: { kind: K; params: SceneParams[K] } }[SceneKind];

export interface SimInput { key: string; label: L; unit: string; min: number; max: number; step: number; value: number }
export interface SimOutput { key: string; label: L; unit: string; get: (v: Vals) => number }

export type Subject = "physics" | "chemistry" | "biology";
export interface Sim {
  id: string;
  subject: Subject;
  topic: string;
  grade: number;
  title: L;
  formula: string;
  law: L;
  inputs: SimInput[];
  outputs: SimOutput[];
  scene: (v: Vals, r: Vals) => Scene;
}
