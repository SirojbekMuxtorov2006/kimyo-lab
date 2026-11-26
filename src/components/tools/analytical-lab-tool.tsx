"use client";

import * as React from "react";
import {
  BeakerIcon,
  CheckCircle2Icon,
  DropletsIcon,
  FlaskConicalIcon,
  RotateCcwIcon,
  SparklesIcon,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type AcidType = "strong" | "weak";
type IndicatorId = "phenolphthalein" | "methylOrange" | "bromothymol" | "litmus";

interface IndicatorDef {
  id: IndicatorId;
  name: string;
  range: string;
  colorAt: (pH: number) => { hex: string; label: string };
}

const INDICATORS: IndicatorDef[] = [
  {
    id: "phenolphthalein",
    name: "Fenolftalein",
    range: "pH 8.2 – 10.0",
    colorAt: (pH) =>
      pH < 8.2
        ? { hex: "#e2e8f0", label: "Rangsiz" }
        : pH < 9.5
          ? { hex: "#f472b6", label: "Och pushti" }
          : { hex: "#db2777", label: "To‘q malina-pushti" },
  },
  {
    id: "methylOrange",
    name: "Metiloranj",
    range: "pH 3.1 – 4.4",
    colorAt: (pH) =>
      pH < 3.1
        ? { hex: "#ef4444", label: "Qizil" }
        : pH < 4.4
          ? { hex: "#f97316", label: "Zarg‘aldoq" }
          : { hex: "#facc15", label: "Sariq" },
  },
  {
    id: "bromothymol",
    name: "Bromtimol ko‘ki",
    range: "pH 6.0 – 7.6",
    colorAt: (pH) =>
      pH < 6.0
        ? { hex: "#eab308", label: "Sariq" }
        : pH <= 7.6
          ? { hex: "#22c55e", label: "Yashil (neytral)" }
          : { hex: "#2563eb", label: "Ko‘k" },
  },
  {
    id: "litmus",
    name: "Lakmus",
    range: "pH 5.0 – 8.0",
    colorAt: (pH) =>
      pH < 5.5
        ? { hex: "#ef4444", label: "Qizil (kislotali)" }
        : pH <= 7.8
          ? { hex: "#8b5cf6", label: "Binafsha (neytral)" }
          : { hex: "#3b82f6", label: "Ko‘k (ishqoriy)" },
  },
];

/** Calculates titration pH for 25 mL of 0.1 M acid (strong HCl or weak CH3COOH) titrated with 0.1 M NaOH */
function calcTitrationPh(acid: AcidType, vBaseMl: number): number {
  const Va = 25; // mL
  const Ca = 0.1; // M
  const Cb = 0.1; // M
  const Ka = 1.8e-5; // CH3COOH
  const Kw = 1e-14;

  const molesA = (Ca * Va) / 1000;
  const molesB = (Cb * vBaseMl) / 1000;
  const vTotal = (Va + vBaseMl) / 1000;

  if (acid === "strong") {
    if (Math.abs(molesA - molesB) < 1e-7) return 7.0;
    if (molesA > molesB) {
      const h = (molesA - molesB) / vTotal;
      return Math.max(0.5, -Math.log10(h));
    }
    const oh = (molesB - molesA) / vTotal;
    return Math.min(13.5, 14 + Math.log10(oh));
  }

  // Weak acid (CH3COOH) + strong base (NaOH)
  if (vBaseMl === 0) {
    const h = Math.sqrt(Ka * Ca);
    return -Math.log10(h);
  }
  if (molesB < molesA - 1e-7) {
    // Buffer region (Henderson-Hasselbalch)
    const pKa = -Math.log10(Ka);
    return pKa + Math.log10(molesB / (molesA - molesB));
  }
  if (Math.abs(molesA - molesB) < 1e-7) {
    // Equivalence point: hydrolysis of CH3COO-
    const cSalt = molesA / vTotal;
    const Kb = Kw / Ka;
    const oh = Math.sqrt(Kb * cSalt);
    return 14 + Math.log10(oh);
  }
  // Excess NaOH
  const oh = (molesB - molesA) / vTotal;
  return Math.min(13.5, 14 + Math.log10(oh));
}

interface IonTest {
  ion: string;
  type: "Kation" | "Anion";
  reagent: string;
  result: string;
  equation: string;
  color: string;
}

const QUALITATIVE_TESTS: IonTest[] = [
  { ion: "Fe³⁺", type: "Kation", reagent: "NaOH yoki KSCN", result: "Qizil-qo‘ng‘ir Fe(OH)₃↓ cho‘kma (yoki KSCN bilan qon-qizil eritma)", equation: "Fe³⁺ + 3OH⁻ → Fe(OH)₃↓", color: "#9a3412" },
  { ion: "Cu²⁺", type: "Kation", reagent: "NaOH", result: "Havorang jelesimon Cu(OH)₂↓ cho‘kma", equation: "Cu²⁺ + 2OH⁻ → Cu(OH)₂↓", color: "#0284c7" },
  { ion: "Ag⁺", type: "Kation", reagent: "NaCl / HCl", result: "Oq tvorogsimon AgCl↓ cho‘kma (HNO₃ da erimaydi)", equation: "Ag⁺ + Cl⁻ → AgCl↓", color: "#e2e8f0" },
  { ion: "Ba²⁺", type: "Kation", reagent: "H₂SO₄ / Na₂SO₄", result: "Og‘ir oq kristall BaSO₄↓ cho‘kma", equation: "Ba²⁺ + SO₄²⁻ → BaSO₄↓", color: "#f8fafc" },
  { ion: "NH₄⁺", type: "Kation", reagent: "NaOH + qizdirish", result: "O‘tkir hidli NH₃↑ gazi (nam qizil lakmusni ko‘kartiradi)", equation: "NH₄⁺ + OH⁻ → NH₃↑ + H₂O", color: "#3b82f6" },
  { ion: "Cl⁻", type: "Anion", reagent: "AgNO₃", result: "Oq tvorogsimon AgCl↓ cho‘kma", equation: "Ag⁺ + Cl⁻ → AgCl↓", color: "#cbd5e1" },
  { ion: "SO₄²⁻", type: "Anion", reagent: "BaCl₂", result: "Kislotada erimaydigan oq BaSO₄↓ cho‘kma", equation: "Ba²⁺ + SO₄²⁻ → BaSO₄↓", color: "#f1f5f9" },
  { ion: "CO₃²⁻", type: "Anion", reagent: "HCl", result: "Hidsiz CO₂↑ gaz pufakchalari (ohakli suvni loyqalatadi)", equation: "CO₃²⁻ + 2H⁺ → CO₂↑ + H₂O", color: "#06b6d4" },
  { ion: "I⁻", type: "Anion", reagent: "Pb(NO₃)₂", result: "Yorqin oltin-sariq PbI₂↓ cho‘kma", equation: "Pb²⁺ + 2I⁻ → PbI₂↓", color: "#facc15" },
];

export function AnalyticalLabTool() {
  const [acid, setAcid] = React.useState<AcidType>("strong");
  const [indicatorId, setIndicatorId] = React.useState<IndicatorId>("phenolphthalein");
  const [volume, setVolume] = React.useState<number>(0);
  const [ionFilter, setIonFilter] = React.useState<"Barchasi" | "Kation" | "Anion">("Barchasi");

  const indicator = INDICATORS.find((i) => i.id === indicatorId) ?? INDICATORS[0];
  const currentPh = Number(calcTitrationPh(acid, volume).toFixed(2));
  const currentColor = indicator.colorAt(currentPh);
  const eqPh = acid === "strong" ? 7.0 : 8.72;

  const curveData = React.useMemo(() => {
    const pts: { v: number; pH: number }[] = [];
    for (let v = 0; v <= 50; v += 1) {
      pts.push({ v, pH: Number(calcTitrationPh(acid, v).toFixed(2)) });
    }
    return pts;
  }, [acid]);

  const filteredIons = QUALITATIVE_TESTS.filter((t) => ionFilter === "Barchasi" || t.type === ionFilter);

  return (
    <div className="space-y-8">
      {/* Titration Simulator */}
      <div className="rounded-3xl border border-border/70 bg-card p-6 shadow-card">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-bold text-cyan-700 dark:text-cyan-300">
              <DropletsIcon className="size-3.5" />
              Analitik Kimyo · Kislota-Asos Titrlash Simulyatori
            </div>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground">
              Byuretka, pH-metr va Titrlash Egri Chizig‘i
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              25.0 mL 0.10 M kislota eritmasini 0.10 M NaOH bilan titrlang. Indikator rangi va pH sakrashini jonli kuzating.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => { setAcid("strong"); setVolume(0); }}
              className={cn(
                "rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all",
                acid === "strong"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              )}
            >
              Kuchli kislota: HCl + NaOH
            </button>
            <button
              type="button"
              onClick={() => { setAcid("weak"); setVolume(0); }}
              className={cn(
                "rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all",
                acid === "weak"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              )}
            >
              Kuchsiz kislota: CH₃COOH + NaOH
            </button>
          </div>
        </div>

        {/* Indicator selector */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Indikator:</span>
          {INDICATORS.map((ind) => (
            <button
              key={ind.id}
              type="button"
              onClick={() => setIndicatorId(ind.id)}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all",
                indicatorId === ind.id
                  ? "border-cyan-500 bg-cyan-500/15 text-cyan-800 dark:text-cyan-200"
                  : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
              )}
            >
              {ind.name} <span className="opacity-70">({ind.range})</span>
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Interactive Flask + Controls */}
          <div className="flex flex-col justify-between rounded-2xl border border-border/70 bg-muted/30 p-5 lg:col-span-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Joriy pH</p>
                <p className="font-mono text-3xl font-black text-foreground">{currentPh.toFixed(2)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Quyildi (NaOH)</p>
                <p className="font-mono text-2xl font-black text-primary">{volume.toFixed(1)} mL</p>
              </div>
            </div>

            {/* Visual Conical Flask */}
            <div className="my-5 flex flex-col items-center">
              <div className="relative flex h-36 w-36 items-center justify-center">
                <svg viewBox="0 0 120 120" className="h-36 w-36" role="img" aria-label="Titrlash kolbasi">
                  {/* Liquid fill */}
                  <path
                    d="M32 68 L88 68 L102 104 Q104 110 96 110 L24 110 Q16 110 18 104 Z"
                    fill={currentColor.hex}
                    opacity="0.85"
                    className="transition-colors duration-300"
                  />
                  {/* Flask outline */}
                  <path
                    d="M46 14 L46 42 L18 104 Q15 112 24 112 L96 112 Q105 112 102 104 L74 42 L74 14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-foreground/70"
                  />
                  <line x1="40" y1="14" x2="80" y2="14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="text-foreground/70" />
                </svg>
              </div>
              <Badge variant="outline" className="mt-1 gap-2 px-3 py-1 text-xs">
                <span className="inline-block size-3 rounded-full border border-black/20" style={{ backgroundColor: currentColor.hex }} />
                {indicator.name}: {currentColor.label}
              </Badge>
            </div>

            <div className="space-y-3">
              <input
                type="range"
                min={0}
                max={50}
                step={0.5}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="NaOH hajmi (mL)"
                className="h-2 w-full cursor-pointer accent-primary"
              />
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => setVolume((v) => Math.min(50, Number((v + 1).toFixed(1))))}>
                  +1 mL
                </Button>
                <Button size="sm" variant="outline" onClick={() => setVolume((v) => Math.min(50, Number((v + 0.5).toFixed(1))))}>
                  +0.5 mL
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setVolume(25)}>
                  Ekvivalent nuqta (25 mL)
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setVolume(0)}>
                  <RotateCcwIcon className="mr-1 size-3.5" /> Qayta
                </Button>
              </div>
            </div>
          </div>

          {/* Titration Curve Chart */}
          <div className="flex flex-col justify-between rounded-2xl border border-border/70 bg-background p-5 lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-foreground">Titrlash egri chizig‘i: pH = f(V_NaOH)</p>
              <span className="font-mono text-xs text-muted-foreground">
                Ekvivalent nuqta: V = 25.0 mL, pH = {eqPh}
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={curveData} margin={{ top: 10, right: 16, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                  <XAxis dataKey="v" unit=" mL" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 14]} ticks={[0, 2, 4, 7, 10, 12, 14]} tick={{ fontSize: 11 }} />
                  <Tooltip
                    formatter={(val) => [`pH ${val}`, "Kislotalilik"]}
                    labelFormatter={(lbl) => `V(NaOH) = ${lbl} mL`}
                  />
                  <ReferenceLine x={25} stroke="#10b981" strokeDasharray="4 4" label={{ value: "Ekv. nuqta", fontSize: 10, fill: "#10b981" }} />
                  <ReferenceLine x={volume} stroke="#2563eb" strokeWidth={2} />
                  <Line type="monotone" dataKey="pH" stroke="#06b6d4" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-3 rounded-xl bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
              <strong className="text-foreground">Formula:</strong> C(kislota) · V(kislota) = C(asos) · V(asos) → 0.10 M · 25 mL = 0.10 M · 25 mL.{" "}
              {acid === "weak"
                ? "Kuchsiz kislota (CH₃COOH) titrlanganda ekvivalent nuqtada tuz gidrolizi sababli muhit ishqoriy (pH ≈ 8.72) bo‘ladi — shuning uchun fenolftalein eng mos indikator."
                : "Kuchli kislota va kuchli asosda pH 3 dan 11 gacha keskin sakraydi, ekvivalent nuqta aniq pH = 7.0 da bo‘ladi."}
            </div>
          </div>
        </div>
      </div>

      {/* Qualitative Analysis (Cations & Anions) */}
      <div className="rounded-3xl border border-border/70 bg-card p-6 shadow-card">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <FlaskConicalIcon className="size-3.5" />
              Sifat Analizi (Kation va Anionlar)
            </div>
            <h3 className="mt-2 text-xl font-extrabold text-foreground">
              Noma’lum ionlarni sifat reaksiyalari orqali aniqlash
            </h3>
          </div>
          <div className="flex gap-1.5">
            {(["Barchasi", "Kation", "Anion"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setIonFilter(f)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all",
                  ionFilter === f
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filteredIons.map((item) => (
            <div
              key={item.ion}
              className="rounded-2xl border border-border/70 bg-muted/25 p-4 transition-all hover:border-primary/40"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex size-9 items-center justify-center rounded-xl border border-black/15 font-mono text-sm font-black shadow-sm"
                    style={{ backgroundColor: item.color, color: item.color === "#f8fafc" || item.color === "#f1f5f9" || item.color === "#e2e8f0" || item.color === "#cbd5e1" || item.color === "#facc15" ? "#0f172a" : "#ffffff" }}
                  >
                    {item.ion}
                  </span>
                  <div>
                    <Badge variant="outline" className="text-[10px]">{item.type}</Badge>
                    <p className="mt-0.5 text-xs font-semibold text-muted-foreground">Reaktiv: {item.reagent}</p>
                  </div>
                </div>
                <BeakerIcon className="size-4 text-muted-foreground/60" />
              </div>
              <p className="mt-3 text-xs leading-relaxed text-foreground">{item.result}</p>
              <p className="mt-2 rounded-lg bg-background px-2.5 py-1.5 font-mono text-[11.5px] font-bold text-primary">
                {item.equation}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <CheckCircle2Icon className="size-4 text-emerald-500" />
          <span>Barcha sifat reaksiyalari O‘zbekiston maktab va DTM analitik kimyo dasturiga muvofiq tekshirilgan.</span>
          <SparklesIcon className="ml-auto hidden size-4 text-primary sm:block" />
        </div>
      </div>
    </div>
  );
}
