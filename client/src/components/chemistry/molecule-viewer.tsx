"use client";

import * as React from "react";
import { atomAppearance, moleculeRadius, molecules, type MoleculeId } from "@/data/molecules";
import { type Box, type Draw, FlatStage } from "@/components/science/flat/flat-stage";
import { drawMolecule, type FlatAtom, type FlatBond } from "@/components/science/flat/molecule";
import { cn } from "@/lib/utils";

const VIEW: Box = [-2, 2, -1.55, 1.35];
const draw: Draw<{ atoms: FlatAtom[]; bonds: FlatBond[]; scale: number; yaw: number; pitch: number }> = (pen, { atoms, bonds, scale, yaw, pitch }) =>
  drawMolecule(pen, atoms, bonds, [0, 0], scale, yaw, pitch);

/** Ball-and-stick drawing of a molecule; dragging it shows the other sides. */
export function MoleculeViewer({ moleculeId, className }: { moleculeId: MoleculeId; className?: string }) {
  const definition = molecules[moleculeId];
  const [view, setView] = React.useState({ yaw: 0.35, pitch: 0.2 });
  const model = React.useMemo(() => ({
    atoms: definition.atoms.map((a): FlatAtom => ({ el: a.element, at: a.position, color: atomAppearance[a.element].color, r: atomAppearance[a.element].radius * 0.72 })),
    bonds: definition.bonds.map((b): FlatBond => [b.a, b.b, b.order]),
    scale: Math.min(1, 1.1 / moleculeRadius(moleculeId)),
  }), [definition, moleculeId]);

  return (
    <div className={cn("relative h-full w-full", className)}>
      <FlatStage draw={draw} params={{ ...model, ...view }} label={definition.formula} animated={false} box={VIEW} onDrag={(dx, dy) => setView((v) => ({ yaw: v.yaw + dx * 1.2, pitch: Math.max(-1.5, Math.min(1.5, v.pitch - dy * 1.2)) }))} />
      <div className="pointer-events-none absolute inset-x-4 bottom-3 flex items-center justify-center gap-2">
        {Object.entries(atomAppearance)
          .filter(([element]) => definition.atoms.some((atom) => atom.element === element))
          .map(([element, appearance]) => (
            <span key={element} className="inline-flex items-center gap-1.5 rounded-full bg-card px-2 py-1 text-[10px] font-bold text-muted-foreground ring-1 ring-border/70">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: appearance.color }} aria-hidden="true" />
              {element}
            </span>
          ))}
      </div>
    </div>
  );
}
