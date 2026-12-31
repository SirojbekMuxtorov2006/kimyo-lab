"use client";

import { BIOLOGY_SIMS } from "@/lib/science/sims/biology";
import { LabShell } from "../lab-shell";
import { BIOLOGY } from "../biology-experiments";
import { simExperiment } from "../sim/sim-view";

const EXPERIMENTS = [...BIOLOGY, ...BIOLOGY_SIMS.map(simExperiment)];

export default function Lab({ initial }: { initial?: string }) {
  return (
    <LabShell
      subject="biology"
      title={{ uz: "Biologiya laboratoriyasi", ru: "Лаборатория биологии", en: "Biology lab" }}
      experiments={EXPERIMENTS}
      initial={initial}
      note={{
        uz: "O‘quv modeli: tuzilmalar soddalashtirilgan, sonlar tajriba o‘lchovi emas.",
        ru: "Учебная модель: структуры упрощены, числа не являются измерениями.",
        en: "Teaching model: structures are simplified and numbers are not measurements.",
      }}
    />
  );
}
