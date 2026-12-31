import type { MolName } from "@/lib/science/sims/types";
import { type Pen, type Pt } from "./pen";

type V3 = [number, number, number];
export interface FlatAtom { el: string; at: V3; r: number; color: string }
export type FlatBond = [a: number, b: number, order?: number];

/** Ball-and-stick molecule seen from the given angles, far atoms first. */
export function drawMolecule(pen: Pen, atoms: FlatAtom[], bonds: FlatBond[], [cx, cy]: Pt, scale: number, yaw: number, pitch: number, letters = true) {
  const [sy, ky, sp, kp] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)];
  const seen = atoms.map(({ at: [x, y, z] }) => {
    const [x1, z1] = [x * ky + z * sy, z * ky - x * sy];
    return { x: cx + x1 * scale, y: cy + (y * kp - z1 * sp) * scale, z: y * sp + z1 * kp };
  });
  const parts = [
    ...bonds.map(([a, b, order = 1]) => ({
      z: (seen[a].z + seen[b].z) / 2 - 0.01,
      paint: () => {
        // sticks start at the surface of each ball, not at its centre
        const long = Math.hypot(...atoms[a].at.map((v, i) => v - atoms[b].at[i])) || 1;
        const inset = (from: number, to: number, r: number) => {
          const k = Math.min(0.45, (r * 0.9) / long);
          return { x: seen[from].x + (seen[to].x - seen[from].x) * k, y: seen[from].y + (seen[to].y - seen[from].y) * k };
        };
        const [p, q] = [inset(a, b, atoms[a].r), inset(b, a, atoms[b].r)];
        const n = Math.hypot(q.x - p.x, q.y - p.y) || 1;
        const [nx, ny] = [-(q.y - p.y) / n, (q.x - p.x) / n];
        for (let k = 0; k < order; k++) {
          const d = (k - (order - 1) / 2) * 0.17 * scale;
          pen.line([[p.x + nx * d, p.y + ny * d], [q.x + nx * d, q.y + ny * d]], "#b6c2ad", order > 1 ? 5 : 8);
        }
      },
    })),
    ...atoms.map((atom, n) => ({
      z: seen[n].z,
      paint: () => {
        const r = atom.r * scale;
        pen.circle(seen[n].x, seen[n].y, r, { fill: atom.color, stroke: "#0b1405", w: 2 });
        pen.circle(seen[n].x - r * 0.3, seen[n].y + r * 0.35, r * 0.25, { fill: "#ffffff", a: 0.35 });
        if (letters) pen.text(atom.el, seen[n].x, seen[n].y, Math.min(0.26, r * 0.95), ["C", "N", "O"].includes(atom.el) ? "#ffffff" : "#111827");
      },
    })),
  ];
  parts.sort((a, b) => a.z - b.z).forEach((x) => x.paint());
}

const LOOK: Record<string, [string, number]> = { H: ["#f8fafc", 0.2], C: ["#4b5563", 0.32], O: ["#ef4444", 0.3], N: ["#3b82f6", 0.3], Na: ["#a855f7", 0.2], Cl: ["#22c55e", 0.32] };
type Mol = { atoms: [string, number, number, number][]; bonds: FlatBond[] };
const rot = (deg: number, r: number): V3 => [Math.cos((deg * Math.PI) / 180) * r, Math.sin((deg * Math.PI) / 180) * r, 0];
const TET: V3[] = [[0, 1, 0], [0.943, -0.333, 0], [-0.471, -0.333, 0.816], [-0.471, -0.333, -0.816]];
const lattice = (): Mol => {
  const atoms: Mol["atoms"] = [];
  const bonds: Mol["bonds"] = [];
  for (let n = 0; n < 27; n++) {
    const [x, y, z] = [n % 3, Math.floor(n / 3) % 3, Math.floor(n / 9)];
    atoms.push([(x + y + z) % 2 ? "Na" : "Cl", (x - 1) * 0.95, (y - 1) * 0.95, (z - 1) * 0.95]);
    if (x < 2) bonds.push([n, n + 1]);
    if (y < 2) bonds.push([n, n + 3]);
    if (z < 2) bonds.push([n, n + 9]);
  }
  return { atoms, bonds };
};
const MOLS: Record<MolName, Mol> = {
  H2O: { atoms: [["O", 0, 0, 0], ["H", ...rot(-37.75, 0.95)], ["H", ...rot(-142.25, 0.95)]], bonds: [[0, 1], [0, 2]] },
  CO2: { atoms: [["C", 0, 0, 0], ["O", 1.15, 0, 0], ["O", -1.15, 0, 0]], bonds: [[0, 1, 2], [0, 2, 2]] },
  O2: { atoms: [["O", -0.6, 0, 0], ["O", 0.6, 0, 0]], bonds: [[0, 1, 2]] },
  CH4: { atoms: [["C", 0, 0, 0], ...TET.map(([x, y, z]) => ["H", x * 1.05, y * 1.05, z * 1.05] as [string, number, number, number])], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]] },
  NH3: { atoms: [["N", 0, 0, 0], ...TET.slice(1).map(([x, y, z]) => ["H", x, y, z] as [string, number, number, number])], bonds: [[0, 1], [0, 2], [0, 3]] },
  C2H4: { atoms: [["C", -0.62, 0, 0], ["C", 0.62, 0, 0], ["H", -1.2, 0.87, 0], ["H", -1.2, -0.87, 0], ["H", 1.2, 0.87, 0], ["H", 1.2, -0.87, 0]], bonds: [[0, 1, 2], [0, 2], [0, 3], [1, 4], [1, 5]] },
  C2H2: { atoms: [["C", -0.55, 0, 0], ["C", 0.55, 0, 0], ["H", -1.5, 0, 0], ["H", 1.5, 0, 0]], bonds: [[0, 1, 3], [0, 2], [1, 3]] },
  C6H6: {
    atoms: [0, 1, 2, 3, 4, 5].flatMap((n) => [["C", ...rot(n * 60, 1.15)], ["H", ...rot(n * 60, 1.85)]] as Mol["atoms"]),
    bonds: [0, 1, 2, 3, 4, 5].flatMap((n) => [[n * 2, ((n + 1) % 6) * 2, n % 2 ? 1 : 2], [n * 2, n * 2 + 1]] as Mol["bonds"]),
  },
  C2H5OH: {
    atoms: [["C", -1.1, -0.2, 0], ["C", 0.1, 0.45, 0], ["O", 1.25, -0.3, 0], ["H", 2, 0.2, 0], ["H", -1.9, 0.4, 0], ["H", -1.2, -0.85, 0.75], ["H", -1.2, -0.85, -0.75], ["H", 0.15, 1.1, 0.75], ["H", 0.15, 1.1, -0.75]],
    bonds: [[0, 1], [1, 2], [2, 3], [0, 4], [0, 5], [0, 6], [1, 7], [1, 8]],
  },
  CH3COOH: { atoms: [["C", -0.9, 0, 0], ["C", 0.4, 0, 0], ["O", 1, 1, 0], ["O", 1.1, -1, 0], ["H", 1.9, -0.9, 0], ["H", -1.3, 0.95, 0], ["H", -1.3, -0.5, 0.8], ["H", -1.3, -0.5, -0.8]], bonds: [[0, 1], [1, 2, 2], [1, 3], [3, 4], [0, 5], [0, 6], [0, 7]] },
  NaCl: lattice(),
};

export const flatMol = (name: MolName): { atoms: FlatAtom[]; bonds: FlatBond[] } => ({
  atoms: MOLS[name].atoms.map(([el, x, y, z]) => ({ el, at: [x, y, z], color: LOOK[el][0], r: LOOK[el][1] })),
  bonds: MOLS[name].bonds,
});
