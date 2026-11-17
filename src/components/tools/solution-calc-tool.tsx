"use client";

import * as React from "react";
import { DropletIcon, FlameIcon, SparklesIcon, CalculatorIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function SolutionCalcTool() {
  // Mass percent state
  const [soluteMass, setSoluteMass] = React.useState("20");
  const [waterMass, setWaterMass] = React.useState("180");

  // Molarity state
  const [moles, setMoles] = React.useState("0.5");
  const [volumeL, setVolumeL] = React.useState("1");

  // pH state
  const [hConc, setHConc] = React.useState("0.001");

  // Dilution state (C1 * V1 = C2 * V2)
  const [c1, setC1] = React.useState("10");
  const [v1, setV1] = React.useState("100");
  const [v2, setV2] = React.useState("500");

  // Computations
  const mSolute = parseFloat(soluteMass) || 0;
  const mWater = parseFloat(waterMass) || 0;
  const totalSolutionMass = mSolute + mWater;
  const massPercent = totalSolutionMass > 0 ? (mSolute / totalSolutionMass) * 100 : 0;

  const n = parseFloat(moles) || 0;
  const v = parseFloat(volumeL) || 0;
  const molarity = v > 0 ? n / v : 0;

  const h = parseFloat(hConc) || 0;
  const ph = h > 0 ? -Math.log10(h) : 7;
  const poh = Math.max(0, 14 - ph);

  const initC = parseFloat(c1) || 0;
  const initV = parseFloat(v1) || 0;
  const finalV = parseFloat(v2) || 0;
  const finalC = finalV > 0 ? (initC * initV) / finalV : 0;

  return (
    <div className="space-y-6">
      <Tabs defaultValue="percent" className="w-full">
        <TabsList className="grid grid-cols-2 sm:grid-cols-4 h-auto p-1 bg-muted/60 rounded-xl">
          <TabsTrigger value="percent" className="text-xs sm:text-sm py-2">
            Massa ulushi (w%)
          </TabsTrigger>
          <TabsTrigger value="molarity" className="text-xs sm:text-sm py-2">
            Molyarlik (CM)
          </TabsTrigger>
          <TabsTrigger value="dilution" className="text-xs sm:text-sm py-2">
            Suyultirish (C₁V₁)
          </TabsTrigger>
          <TabsTrigger value="ph" className="text-xs sm:text-sm py-2">
            pH Shkalasi
          </TabsTrigger>
        </TabsList>

        {/* Mass Percent */}
        <TabsContent value="percent" className="space-y-4 pt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-border/70 bg-card p-5 shadow-card">
              <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                Erigan modda massasi (g)
              </label>
              <Input
                type="number"
                value={soluteMass}
                onChange={(e) => setSoluteMass(e.target.value)}
                className="h-11 font-mono text-base"
              />
              <label className="text-xs font-semibold text-foreground uppercase tracking-wider block pt-2">
                Erituvchi (suv) massasi (g)
              </label>
              <Input
                type="number"
                value={waterMass}
                onChange={(e) => setWaterMass(e.target.value)}
                className="h-11 font-mono text-base"
              />
            </div>

            <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-cyan/10 p-6 flex flex-col justify-center">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                Eritmaning foiz konsentratsiyasi (w%)
              </span>
              <div className="font-mono text-4xl sm:text-5xl font-black text-foreground mt-2">
                {massPercent.toFixed(2)} %
              </div>
              <div className="mt-4 text-xs text-muted-foreground space-y-1">
                <p>Eritmaning umumiy massasi: <b className="text-foreground">{totalSolutionMass} g</b></p>
                <p className="font-mono">Formula: w = (m_modda / m_eritma) × 100%</p>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Molarity */}
        <TabsContent value="molarity" className="space-y-4 pt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-border/70 bg-card p-5 shadow-card">
              <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                Erigan modda miqdori (mol)
              </label>
              <Input
                type="number"
                step="0.01"
                value={moles}
                onChange={(e) => setMoles(e.target.value)}
                className="h-11 font-mono text-base"
              />
              <label className="text-xs font-semibold text-foreground uppercase tracking-wider block pt-2">
                Eritma hajmi (litr)
              </label>
              <Input
                type="number"
                step="0.1"
                value={volumeL}
                onChange={(e) => setVolumeL(e.target.value)}
                className="h-11 font-mono text-base"
              />
            </div>

            <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-cyan/10 p-6 flex flex-col justify-center">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                Molyar konsentratsiya (CM)
              </span>
              <div className="font-mono text-4xl sm:text-5xl font-black text-foreground mt-2">
                {molarity.toFixed(3)}{" "}
                <span className="text-xl font-normal text-muted-foreground">mol / l</span>
              </div>
              <p className="mt-4 text-xs text-muted-foreground font-mono">
                Formula: CM = n / V
              </p>
            </div>
          </div>
        </TabsContent>

        {/* Dilution */}
        <TabsContent value="dilution" className="space-y-4 pt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-border/70 bg-card p-5 shadow-card">
              <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                Dastlabki konsentratsiya (C₁)
              </label>
              <Input
                type="number"
                value={c1}
                onChange={(e) => setC1(e.target.value)}
                className="h-11 font-mono text-base"
              />
              <label className="text-xs font-semibold text-foreground uppercase tracking-wider block pt-1">
                Dastlabki hajm (V₁, ml)
              </label>
              <Input
                type="number"
                value={v1}
                onChange={(e) => setV1(e.target.value)}
                className="h-11 font-mono text-base"
              />
              <label className="text-xs font-semibold text-foreground uppercase tracking-wider block pt-1">
                Yangi umumiy hajm (V₂, ml)
              </label>
              <Input
                type="number"
                value={v2}
                onChange={(e) => setV2(e.target.value)}
                className="h-11 font-mono text-base"
              />
            </div>

            <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-cyan/10 p-6 flex flex-col justify-center">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                Hosil bo‘lgan konsentratsiya (C₂)
              </span>
              <div className="font-mono text-4xl sm:text-5xl font-black text-foreground mt-2">
                {finalC.toFixed(2)} %
              </div>
              <div className="mt-4 text-xs text-muted-foreground space-y-1">
                <p>Qo‘shilgan suv hajmi: <b className="text-foreground">{Math.max(0, finalV - initV)} ml</b></p>
                <p className="font-mono">Qoida: C₁ · V₁ = C₂ · V₂</p>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* pH Scale */}
        <TabsContent value="ph" className="space-y-4 pt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-border/70 bg-card p-5 shadow-card">
              <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                Vodorod ionlari konsentratsiyasi [H⁺] (mol/l)
              </label>
              <Input
                type="number"
                step="0.0001"
                value={hConc}
                onChange={(e) => setHConc(e.target.value)}
                className="h-11 font-mono text-base"
              />
              <div className="flex gap-2 pt-2">
                {["0.1", "0.001", "0.0000001", "0.0000000001"].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setHConc(val)}
                    className="px-2 py-1 text-xs font-mono rounded bg-muted hover:bg-muted/80 text-foreground"
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-cyan/10 p-6 flex flex-col justify-center">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                Vodorod ko‘rsatkichi (pH)
              </span>
              <div className="font-mono text-4xl sm:text-5xl font-black text-foreground mt-2 flex items-baseline gap-3">
                <span>{ph.toFixed(2)}</span>
                <Badge
                  variant={ph < 6.5 ? "destructive" : ph > 7.5 ? "accentGradient" : "default"}
                  className="text-xs uppercase"
                >
                  {ph < 6.5 ? "Kislotali muhit" : ph > 7.5 ? "Ishqoriy muhit" : "Neytral muhit"}
                </Badge>
              </div>
              <p className="mt-4 text-xs text-muted-foreground font-mono">
                pOH = {poh.toFixed(2)} · Formula: pH = -lg[H⁺]
              </p>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
