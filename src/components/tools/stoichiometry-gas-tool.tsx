"use client";

import * as React from "react";
import { CalculatorIcon, CheckCircle2Icon, FlameIcon, PrinterIcon, ScaleIcon, WindIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StoichPreset {
  label: string;
  equation: string;
  aName: string;
  aCoeff: number;
  aMr: number;
  bName: string;
  bCoeff: number;
  bMr: number;
  pName: string;
  pCoeff: number;
  pMr: number;
}

const PRESETS: StoichPreset[] = [
  {
    label: "Ammiak sintezi",
    equation: "N₂ + 3H₂ → 2NH₃",
    aName: "N₂",
    aCoeff: 1,
    aMr: 28,
    bName: "H₂",
    bCoeff: 3,
    bMr: 2,
    pName: "NH₃",
    pCoeff: 2,
    pMr: 17,
  },
  {
    label: "Neytrallanish",
    equation: "H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O",
    aName: "H₂SO₄",
    aCoeff: 1,
    aMr: 98,
    bName: "NaOH",
    bCoeff: 2,
    bMr: 40,
    pName: "Na₂SO₄",
    pCoeff: 1,
    pMr: 142,
  },
  {
    label: "Suv sintezi",
    equation: "2H₂ + O₂ → 2H₂O",
    aName: "H₂",
    aCoeff: 2,
    aMr: 2,
    bName: "O₂",
    bCoeff: 1,
    bMr: 32,
    pName: "H₂O",
    pCoeff: 2,
    pMr: 18,
  },
  {
    label: "Rux + HCl",
    equation: "Zn + 2HCl → ZnCl₂ + H₂",
    aName: "Zn",
    aCoeff: 1,
    aMr: 65,
    bName: "HCl",
    bCoeff: 2,
    bMr: 36.5,
    pName: "ZnCl₂",
    pCoeff: 1,
    pMr: 136,
  },
];

export function StoichiometryGasTool() {
  // Limiting reagent & Yield state
  const [presetIdx, setPresetIdx] = React.useState(0);
  const preset = PRESETS[presetIdx];
  const [massA, setMassA] = React.useState("28");
  const [massB, setMassB] = React.useState("10");
  const [actualYieldMass, setActualYieldMass] = React.useState("30");

  // Ideal gas law PV = nRT state (R = 8.314 kPa·L / (mol·K))
  const [solveFor, setSolveFor] = React.useState<"V" | "P" | "n" | "T">("V");
  const [pVal, setPVal] = React.useState("101.325"); // kPa
  const [vVal, setVVal] = React.useState("22.4"); // L
  const [nVal, setNVal] = React.useState("1"); // mol
  const [tVal, setTVal] = React.useState("273.15"); // K

  const stoich = React.useMemo(() => {
    const mA = parseFloat(massA);
    const mB = parseFloat(massB);
    const mActual = parseFloat(actualYieldMass);
    if (!Number.isFinite(mA) || !Number.isFinite(mB) || mA <= 0 || mB <= 0) return null;

    const nA = mA / preset.aMr;
    const nB = mB / preset.bMr;
    const ratioA = nA / preset.aCoeff;
    const ratioB = nB / preset.bCoeff;

    const aIsLimiting = ratioA <= ratioB;
    const limitingName = aIsLimiting ? preset.aName : preset.bName;
    const excessName = aIsLimiting ? preset.bName : preset.aName;
    const baseRatio = Math.min(ratioA, ratioB);

    const nProduct = baseRatio * preset.pCoeff;
    const theoreticalMass = nProduct * preset.pMr;

    const excessUsedMoles = baseRatio * (aIsLimiting ? preset.bCoeff : preset.aCoeff);
    const excessRemainingMoles = (aIsLimiting ? nB : nA) - excessUsedMoles;
    const excessRemainingMass = excessRemainingMoles * (aIsLimiting ? preset.bMr : preset.aMr);

    const yieldPercent =
      Number.isFinite(mActual) && mActual > 0 && theoreticalMass > 0
        ? (mActual / theoreticalMass) * 100
        : null;

    return {
      nA,
      nB,
      limitingName,
      excessName,
      nProduct,
      theoreticalMass,
      excessRemainingMass,
      yieldPercent,
    };
  }, [massA, massB, actualYieldMass, preset]);

  const gasResult = React.useMemo(() => {
    const R = 8.314;
    const P = parseFloat(pVal);
    const V = parseFloat(vVal);
    const n = parseFloat(nVal);
    const T = parseFloat(tVal);
    if (solveFor === "V" && P > 0 && n > 0 && T > 0) {
      return { value: ((n * R * T) / P).toFixed(3), unit: "L", formula: "V = (n · R · T) / P" };
    }
    if (solveFor === "P" && V > 0 && n > 0 && T > 0) {
      return { value: ((n * R * T) / V).toFixed(3), unit: "kPa", formula: "P = (n · R · T) / V" };
    }
    if (solveFor === "n" && P > 0 && V > 0 && T > 0) {
      return { value: ((P * V) / (R * T)).toFixed(4), unit: "mol", formula: "n = (P · V) / (R · T)" };
    }
    if (solveFor === "T" && P > 0 && V > 0 && n > 0) {
      const k = (P * V) / (n * R);
      return { value: `${k.toFixed(2)} K (${(k - 273.15).toFixed(2)} °C)`, unit: "", formula: "T = (P · V) / (n · R)" };
    }
    return null;
  }, [solveFor, pVal, vVal, nVal, tVal]);

  return (
    <div className="space-y-8">
      {/* Limiting Reagent & Yield Solver */}
      <div className="rounded-3xl border border-border/70 bg-card p-6 shadow-card">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
              <ScaleIcon className="size-3.5" />
              Stexiometriya · Cheklovchi Reagent va Unum (%)
            </div>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground">
              Bosqichma-bosqich Stexiometriya Yechuvchi
            </h2>
          </div>
          <Button variant="outline" size="sm" onClick={() => window.print()} className="self-start">
            <PrinterIcon className="mr-1.5 size-4" /> PDF / Chop etish
          </Button>
        </div>

        {/* Presets */}
        <div className="mt-4 flex flex-wrap gap-2">
          {PRESETS.map((p, idx) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setPresetIdx(idx)}
              className={cn(
                "rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all",
                presetIdx === idx
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
              )}
            >
              {p.label}: <span className="font-mono">{p.equation}</span>
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-border/70 bg-muted/30 p-5 lg:col-span-5">
            <div className="rounded-xl bg-background p-3 text-center font-mono text-sm font-extrabold text-primary">
              {preset.equation}
            </div>
            <div className="space-y-3">
              <div>
                <Label className="text-xs font-semibold">
                  1-reaktiv massasi: {preset.aName} (Mr = {preset.aMr} g/mol), gramm
                </Label>
                <Input type="number" min="0" step="0.1" value={massA} onChange={(e) => setMassA(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label className="text-xs font-semibold">
                  2-reaktiv massasi: {preset.bName} (Mr = {preset.bMr} g/mol), gramm
                </Label>
                <Input type="number" min="0" step="0.1" value={massB} onChange={(e) => setMassB(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label className="text-xs font-semibold">
                  Amaliy olingan {preset.pName} massasi (ixtiyoriy, unum η% uchun), gramm
                </Label>
                <Input type="number" min="0" step="0.1" value={actualYieldMass} onChange={(e) => setActualYieldMass(e.target.value)} className="mt-1" />
              </div>
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-border/70 bg-background p-5 lg:col-span-7">
            <p className="flex items-center gap-2 text-sm font-bold text-foreground">
              <CalculatorIcon className="size-4 text-primary" /> Bosqichma-bosqich hisob-kitob
            </p>
            {stoich ? (
              <div className="space-y-3 text-sm">
                <div className="rounded-xl border border-border/60 bg-muted/30 p-3 font-mono text-xs">
                  1) n({preset.aName}) = {massA} / {preset.aMr} = <strong>{stoich.nA.toFixed(3)} mol</strong>
                  <br />
                  2) n({preset.bName}) = {massB} / {preset.bMr} = <strong>{stoich.nB.toFixed(3)} mol</strong>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge className="bg-emerald-600 text-white">Cheklovchi reagent: {stoich.limitingName}</Badge>
                  <Badge variant="outline">
                    Ortiqcha ({stoich.excessName}): {stoich.excessRemainingMass.toFixed(2)} g qoladi
                  </Badge>
                </div>
                <div className="rounded-xl border border-primary/25 bg-primary/5 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Nazariy mahsulot ({preset.pName})
                  </p>
                  <p className="mt-1 font-mono text-2xl font-black text-primary">
                    {stoich.theoreticalMass.toFixed(2)} g{" "}
                    <span className="text-sm font-semibold text-muted-foreground">
                      ({stoich.nProduct.toFixed(3)} mol)
                    </span>
                  </p>
                  {stoich.yieldPercent !== null && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2Icon className="size-4" />
                      Reaksiya unumi (η) = ({actualYieldMass} / {stoich.theoreticalMass.toFixed(2)}) × 100% ={" "}
                      <strong>{stoich.yieldPercent.toFixed(1)}%</strong>
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Hisoblash uchun musbat massalarni kiriting.</p>
            )}
          </div>
        </div>
      </div>

      {/* Ideal Gas Law PV = nRT */}
      <div className="rounded-3xl border border-border/70 bg-card p-6 shadow-card">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-violet-500/10 px-3 py-1 text-xs font-bold text-violet-600 dark:text-violet-400">
              <WindIcon className="size-3.5" />
              Gaz Qonunlari · Mendeleyev-Klapeyron (PV = nRT)
            </div>
            <h3 className="mt-2 text-xl font-extrabold text-foreground">
              Ideal Gaz Holat Tenglamasi Kalkulyatori
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            {(["V", "P", "n", "T"] as const).map((target) => (
              <button
                key={target}
                type="button"
                onClick={() => setSolveFor(target)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 font-mono text-xs font-bold transition-all",
                  solveFor === target
                    ? "border-violet-600 bg-violet-600 text-white"
                    : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
                )}
              >
                {target} ni topish
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Label className="text-xs font-semibold">Bosim P (kPa)</Label>
            <Input type="number" disabled={solveFor === "P"} value={pVal} onChange={(e) => setPVal(e.target.value)} className="mt-1" />
          </div>
          <div>
            <Label className="text-xs font-semibold">Hajm V (Litr)</Label>
            <Input type="number" disabled={solveFor === "V"} value={vVal} onChange={(e) => setVVal(e.target.value)} className="mt-1" />
          </div>
          <div>
            <Label className="text-xs font-semibold">Modda miqdori n (mol)</Label>
            <Input type="number" disabled={solveFor === "n"} value={nVal} onChange={(e) => setNVal(e.target.value)} className="mt-1" />
          </div>
          <div>
            <Label className="text-xs font-semibold">Harorat T (Kelvin, 0°C = 273.15 K)</Label>
            <Input type="number" disabled={solveFor === "T"} value={tVal} onChange={(e) => setTVal(e.target.value)} className="mt-1" />
          </div>
        </div>

        {gasResult && (
          <div className="mt-5 flex flex-col gap-2 rounded-2xl border border-violet-500/25 bg-violet-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-xs font-semibold text-muted-foreground">
                Formula: {gasResult.formula} (R = 8.314 kPa·L/(mol·K))
              </p>
              <p className="mt-1 font-mono text-2xl font-black text-violet-700 dark:text-violet-300">
                {solveFor} = {gasResult.value} {gasResult.unit}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <FlameIcon className="size-4 text-amber-500" />
              <span>Normal sharoit (n.sh.): 1 mol gaz = 22.4 L (101.325 kPa, 273.15 K)</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
