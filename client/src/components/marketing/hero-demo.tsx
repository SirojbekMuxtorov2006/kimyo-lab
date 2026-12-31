"use client";

import { ArrowRightIcon, AtomIcon, DnaIcon, FlaskConicalIcon, RulerIcon, SparklesIcon } from "lucide-react";
import * as React from "react";
import { IconBadge } from "@/components/shared/icon-badge";
import { drawMendel, drawPendulum } from "@/components/science/flat/classic";
import { type Draw, FlatStage } from "@/components/science/flat/flat-stage";
import { TAU } from "@/components/science/flat/pen";
import { Link } from "@/i18n/navigation";
import { type Genotype, punnett } from "@/lib/science/biology";
import type { Lang } from "@/lib/science/i18n";
import { pendulumPeriod } from "@/lib/science/physics";

const TEXT = {
  uz: { title: "Hozir sinab ko‘ring", tabs: ["Fizika", "Kimyo", "Biologiya"], len: "Ip uzunligi", period: "Davr", z: "Protonlar soni", shells: "Qavatlar", parent: "Ota-ona", yellow: "Sariq no‘xat", full: "To‘liq laboratoriyani ochish", live: "Jonli" },
  ru: { title: "Попробуйте прямо здесь", tabs: ["Физика", "Химия", "Биология"], len: "Длина нити", period: "Период", z: "Число протонов", shells: "Оболочки", parent: "Родитель", yellow: "Жёлтые", full: "Открыть всю лабораторию", live: "Live" },
  en: { title: "Try it right here", tabs: ["Physics", "Chemistry", "Biology"], len: "String length", period: "Period", z: "Protons", shells: "Shells", parent: "Parent", yellow: "Yellow peas", full: "Open the full lab", live: "Live" },
};
const SYMBOLS = ["H", "He", "Li", "Be", "B", "C", "N", "O", "F", "Ne", "Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar"];

const drawAtom: Draw<{ shells: number[]; symbol: string }> = (pen, { shells, symbol }, clock) => {
  shells.forEach((count, s) => {
    const r = 0.65 + s * 0.55;
    pen.circle(0, 1.95, r, { stroke: "#64748b", w: 1.8 });
    const turn = clock.phase(1.2 / (s + 1), `s${s}`);
    for (let n = 0; n < count; n++) {
      const a = turn + (n / count) * TAU;
      pen.circle(Math.cos(a) * r, 1.95 + Math.sin(a) * r, 0.1, { fill: s === shells.length - 1 ? "#facc15" : "#a3e635" });
    }
  });
  pen.circle(0, 1.95, 0.36, { fill: "#10b981" });
  pen.text(symbol, 0, 1.95, 0.32);
};

const GENOTYPES: Genotype[] = ["AA", "Aa", "aa"];
const tabColors = [
  "bg-blue-500 shadow-[0_6px_16px_-6px_rgba(59,130,246,0.8)]",
  "bg-violet-500 shadow-[0_6px_16px_-6px_rgba(139,92,246,0.8)]",
  "bg-rose-500 shadow-[0_6px_16px_-6px_rgba(244,63,94,0.8)]",
];
const tabRings = ["ring-blue-400/50", "ring-violet-400/50", "ring-rose-400/50"];
const tabIcons = [AtomIcon, FlaskConicalIcon, DnaIcon];
const hrefs = ["/labs/physics?exp=pendulum", "/labs/chemistry", "/labs/biology?exp=mendel"];

function Range({
  label,
  value,
  shown,
  min,
  max,
  step,
  onChange,
  tab,
}: {
  label: string;
  value: number;
  shown: string;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  tab: number;
}) {
  const accents = ["accent-blue-400", "accent-violet-400", "accent-rose-400"];
  return (
    <label className="block rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
      <span className="flex items-center justify-between gap-2 text-sm font-bold text-slate-200">
        <span className="flex items-center gap-2">
          <RulerIcon className="size-4 text-lime-300" aria-hidden="true" />
          {label}
        </span>
        <span className="font-mono text-[13px] text-lime-200">{shown}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`mt-2 h-2 w-full cursor-pointer ${accents[tab]}`}
      />
    </label>
  );
}

/** A working slice of each lab, so visitors can play before choosing a subject. */
export function HeroDemo({ lang }: { lang: Lang }) {
  const x = TEXT[lang];
  const [tab, setTab] = React.useState(0);
  const [length, setLength] = React.useState(2);
  const [z, setZ] = React.useState(11);
  const [p1, setP1] = React.useState<Genotype>("Aa");
  const [p2, setP2] = React.useState<Genotype>("Aa");
  const shells = [Math.min(z, 2), Math.min(Math.max(z - 2, 0), 8), Math.max(z - 10, 0)].filter(Boolean);
  const cross = punnett(p1, p2);

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0b1424] p-4 text-left text-white shadow-[0_36px_80px_-34px_rgba(8,12,24,0.7)] sm:p-5">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(24rem_16rem_at_0%_0%,rgba(132,204,22,0.2),transparent_65%),radial-gradient(22rem_16rem_at_100%_0%,rgba(59,130,246,0.2),transparent_65%),radial-gradient(22rem_16rem_at_60%_100%,rgba(139,92,246,0.16),transparent_70%)]" aria-hidden="true" />
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2.5 text-sm font-extrabold text-white">
          <IconBadge icon={SparklesIcon} className="!size-9" />
          <span className="flex flex-col leading-tight">
            <span>{x.title}</span>
            <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-lime-300">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-lime-400 opacity-75" />
                <span className="relative inline-flex size-1.5 rounded-full bg-lime-400" />
              </span>
              {x.live}
            </span>
          </span>
        </p>
        <div className="flex gap-1 rounded-full border border-white/10 bg-white/[0.06] p-1 backdrop-blur">
          {x.tabs.map((name, i) => {
            const TabIcon = tabIcons[i];
            return (
              <button
                key={name}
                type="button"
                aria-pressed={tab === i}
                onClick={() => setTab(i)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all duration-200 ${
                  tab === i
                    ? `${tabColors[i]} text-white ring-2 ring-offset-2 ring-offset-[#0b1424] ${tabRings[i]}`
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <TabIcon className="size-3.5" aria-hidden="true" />
                {name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative mt-4 h-64 overflow-hidden rounded-2xl border border-white/10 bg-[#08101d] p-2 sm:h-72">
        <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-60" aria-hidden="true" />
        <div className="relative h-full">
          {tab === 0 ? <FlatStage key="p" draw={drawPendulum} params={{ length, amplitude: 25, running: true }} label={`${x.period}: ${pendulumPeriod(length, 25).toFixed(2)} s`} /> : null}
          {tab === 1 ? <FlatStage key="c" draw={drawAtom} params={{ shells, symbol: SYMBOLS[z - 1] }} label={`${SYMBOLS[z - 1]}: ${shells.join(", ")}`} /> : null}
          {tab === 2 ? <FlatStage key="b" draw={drawMendel} params={{ p1, p2, cells: cross.cells }} label={`${p1} × ${p2}`} animated={false} /> : null}
        </div>
      </div>

      <div className="relative mt-3 min-h-[6.5rem]">
        {tab === 0 ? <Range tab={0} label={x.len} value={length} shown={`${length.toFixed(1)} m · ${x.period} ${pendulumPeriod(length, 25).toFixed(2)} s`} min={0.5} max={3} step={0.1} onChange={setLength} /> : null}
        {tab === 1 ? <Range tab={1} label={x.z} value={z} shown={`${z} · ${x.shells} ${shells.join("-")}`} min={1} max={18} step={1} onChange={setZ} /> : null}
        {tab === 2 ? (
          <div className="space-y-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
            {([[p1, setP1], [p2, setP2]] as const).map(([value, set], i) => (
              <div key={i} className="flex flex-wrap items-center gap-2 text-sm font-bold text-slate-200">
                <span className="w-24">{x.parent} {i + 1}</span>
                {GENOTYPES.map((g) => (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={value === g}
                    onClick={() => set(g)}
                    className={`h-9 w-14 rounded-xl font-mono text-sm transition-all ${
                      value === g ? "bg-lime-300 text-slate-950 shadow-[0_8px_18px_-8px_rgba(163,230,53,0.8)]" : "bg-white/10 hover:bg-white/20"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            ))}
            <p className="text-xs font-semibold text-slate-300">{x.yellow}: <span className="text-lime-300">{cross.AA + cross.Aa}%</span></p>
          </div>
        ) : null}
      </div>

      <Link
        href={hrefs[tab]}
        className="relative mt-3 flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.07] py-3 text-center text-sm font-bold text-white transition-all duration-200 hover:border-lime-300/40 hover:bg-lime-300 hover:text-slate-950 hover:shadow-[0_14px_28px_-14px_rgba(163,230,53,0.8)]"
      >
        <FlaskConicalIcon className="size-4" aria-hidden="true" />
        {x.full}
        <ArrowRightIcon className="nudge size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
