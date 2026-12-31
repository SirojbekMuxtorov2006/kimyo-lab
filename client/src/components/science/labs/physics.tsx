"use client";

import { PHYSICS_SIMS } from "@/lib/science/sims/physics";
import { LabShell } from "../lab-shell";
import { PHYSICS } from "../physics-experiments";
import { simExperiment } from "../sim/sim-view";

const EXPERIMENTS = [...PHYSICS, ...PHYSICS_SIMS.map(simExperiment)];

export default function Lab({ initial }: { initial?: string }) {
  return (
    <LabShell
      subject="physics"
      title={{ uz: "Fizika laboratoriyasi", ru: "Лаборатория физики", en: "Physics lab" }}
      experiments={EXPERIMENTS}
      initial={initial}
    />
  );
}
