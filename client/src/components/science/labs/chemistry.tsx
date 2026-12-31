"use client";

import { CHEMISTRY_SIMS } from "@/lib/science/sims/chemistry";
import { LabShell } from "../lab-shell";
import { simExperiment } from "../sim/sim-view";

const EXPERIMENTS = CHEMISTRY_SIMS.map(simExperiment);

export default function Lab({ initial }: { initial?: string }) {
  return (
    <LabShell
      subject="chemistry"
      title={{ uz: "Kimyo laboratoriyasi", ru: "Лаборатория химии", en: "Chemistry lab" }}
      experiments={EXPERIMENTS}
      initial={initial}
    />
  );
}
