"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import { DownloadIcon, RotateCcwIcon, TargetIcon } from "lucide-react";
import { asLang, type L } from "@/lib/science/i18n";
import { challenge, defaults, fmt, lesson, questions, results, snap, trend, trendText, withUnit } from "@/lib/science/sims/engine";
import type { Sim, Vals } from "@/lib/science/sims/types";
import { cn } from "@/lib/utils";
import type { Experiment } from "../lab-shell";
import { type Draw, FlatBoard } from "../flat/flat-stage";
import { SCENES, STILL } from "../flat/scenes";
import { AskTeacher, TeacherBar } from "../teacher/teacher-bar";
import { Choice, primaryButton, Readouts, Slider } from "../ui";

const T = {
  reset: { uz: "Boshlang‘ich holat", ru: "Сбросить", en: "Reset" },
  record: { uz: "Jadvalga yozish", ru: "Записать", en: "Record" },
  csv: { uz: "CSV yuklab olish", ru: "Скачать CSV", en: "Download CSV" },
  clear: { uz: "Tozalash", ru: "Очистить", en: "Clear" },
  graph: { uz: "Grafik", ru: "График", en: "Graph" },
  axis: { uz: "Gorizontal o‘q", ru: "Горизонтальная ось", en: "Horizontal axis" },
  challenge: { uz: "Amaliy topshiriq", ru: "Практическое задание", en: "Challenge" },
  reach: { uz: "Slayderlar bilan shu qiymatga erishing", ru: "Добейтесь ползунками этого значения", en: "Use the sliders to reach this value" },
  done: { uz: "Bajarildi!", ru: "Готово!", en: "Done!" },
  qFormula: { uz: "Formula nimani bildiradi?", ru: "Что означает формула?", en: "What does the formula mean?" },
  qNow: { uz: "Hozirgi natijani tushuntiring", ru: "Объясните текущий результат", en: "Explain the current result" },
  qTrend: { uz: "Nimaga bog‘liq?", ru: "От чего это зависит?", en: "What does it depend on?" },
} satisfies Record<string, L>;

function Graph({ sim, values, axis }: { sim: Sim; values: Vals; axis: string }) {
  const lang = asLang(useLocale());
  const [hover, setHover] = React.useState<number | null>(null);
  const input = sim.inputs.find((x) => x.key === axis)!;
  const out = sim.outputs[0];
  const [W, H, L0, R, TOP, B] = [340, 190, 50, 12, 12, 30];
  const points = React.useMemo(
    () => Array.from({ length: 61 }, (_, n) => {
      const x = snap(input, n / 60);
      return { x, y: out.get({ ...values, [input.key]: x }) };
    }),
    [input, out, values]
  );
  const ys = points.map((p) => p.y);
  let [lo, hi] = [Math.min(...ys), Math.max(...ys)];
  if (lo > 0 && lo < hi * 0.5) lo = 0;
  if (hi - lo < 1e-12) [lo, hi] = [lo - Math.abs(lo || 1) * 0.5, hi + Math.abs(hi || 1) * 0.5];
  const px = (x: number) => L0 + ((x - input.min) / (input.max - input.min)) * (W - L0 - R);
  const py = (y: number) => TOP + (1 - (y - lo) / (hi - lo)) * (H - TOP - B);
  const now = { x: values[input.key], y: out.get(values) };
  const tip = hover === null ? null : points[hover];
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const share = (((e.clientX - box.left) / box.width) * W - L0) / (W - L0 - R);
    setHover(Math.round(Math.min(1, Math.max(0, share)) * 60));
  };
  return (
    <figure className="rounded-2xl border border-white/10 bg-[#080b14] p-2">
      <figcaption className="px-1 text-[12px] font-semibold text-slate-200">
        {out.label[lang]}{out.unit ? `, ${out.unit}` : ""}
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full touch-pan-y" role="img" aria-label={`${out.label[lang]} / ${input.label[lang]}: ${trendText(trend(sim, axis, values))[lang]}`} onPointerMove={move} onPointerLeave={() => setHover(null)}>
        {[0, 0.5, 1].map((k) => (
          <g key={k}>
            <line x1={L0} x2={W - R} y1={py(lo + k * (hi - lo))} y2={py(lo + k * (hi - lo))} stroke="#ffffff" strokeOpacity={k ? 0.08 : 0.25} />
            <text x={L0 - 6} y={py(lo + k * (hi - lo)) + 3.5} textAnchor="end" fontSize={10} fill="#9c9dcb">{fmt(lo + k * (hi - lo))}</text>
            <text x={px(input.min + k * (input.max - input.min))} y={H - 16} textAnchor={k === 0 ? "start" : k === 1 ? "end" : "middle"} fontSize={10} fill="#9c9dcb">{fmt(input.min + k * (input.max - input.min))}</text>
          </g>
        ))}
        <text x={(L0 + W - R) / 2} y={H - 3} textAnchor="middle" fontSize={10.5} fill="#c7c7e2">{input.label[lang]}{input.unit ? `, ${input.unit}` : ""}</text>
        <polyline points={points.map((p) => `${px(p.x)},${py(p.y)}`).join(" ")} fill="none" stroke="#b0d97a" strokeWidth={2} strokeLinejoin="round" />
        <circle cx={px(now.x)} cy={py(now.y)} r={5} fill="#facc15" stroke="#080b14" strokeWidth={2} />
        {tip ? (
          <g pointerEvents="none">
            <line x1={px(tip.x)} x2={px(tip.x)} y1={TOP} y2={H - B} stroke="#fff" strokeOpacity={0.35} />
            <circle cx={px(tip.x)} cy={py(tip.y)} r={4} fill="#b0d97a" stroke="#080b14" strokeWidth={2} />
            <g transform={`translate(${Math.min(W - 128, Math.max(L0, px(tip.x) - 62))},${py(tip.y) < 60 ? H - B - 26 : TOP})`}>
              <rect width={124} height={20} rx={6} fill="#000" fillOpacity={0.8} />
              <text x={62} y={14} textAnchor="middle" fontSize={11} fill="#fff">{fmt(tip.x)} → {withUnit(tip.y, out.unit)}</text>
            </g>
          </g>
        ) : null}
      </svg>
    </figure>
  );
}

function SimPanel({ sim, values, setValues }: { sim: Sim; values: Vals; setValues: React.Dispatch<React.SetStateAction<Vals>> }) {
  const lang = asLang(useLocale());
  const [axis, setAxis] = React.useState(sim.inputs[0].key);
  const [rows, setRows] = React.useState<Vals[]>([]);
  const r = results(sim, values);
  const goal = React.useMemo(() => challenge(sim), [sim]);
  const reached = goal !== null && Math.abs(r[sim.outputs[0].key] - goal.target) <= goal.tolerance;
  const [won, setWon] = React.useState(false);
  if (reached && !won) setWon(true);
  const columns = [...sim.inputs, ...sim.outputs].map((c) => ({ key: c.key, head: `${c.label[lang]}${c.unit ? `, ${c.unit}` : ""}` }));

  function download() {
    const cell = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const csv = [columns.map((c) => cell(c.head)), ...rows.map((row) => columns.map((c) => String(row[c.key])))].map((x) => x.join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${sim.id}.csv` });
    a.click();
    URL.revokeObjectURL(url);
  }
  const ghost = "rounded-xl border border-white/15 px-3 py-2 text-[12.5px] font-bold text-slate-200 hover:bg-white/10 inline-flex items-center gap-1.5";

  return (
    <>
      <div className="space-y-3">
        {sim.inputs.map((x) => (
          <Slider key={x.key} label={x.label[lang]} value={values[x.key]} min={x.min} max={x.max} step={x.step} unit={x.unit ? ` ${x.unit}` : ""} onChange={(v) => setValues((old) => ({ ...old, [x.key]: v }))} />
        ))}
      </div>
      <Readouts items={sim.outputs.map((x) => [x.label[lang], withUnit(r[x.key], x.unit)])} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className={cn(primaryButton, "py-2")} onClick={() => setRows((old) => [...old, { ...values, ...r }].slice(-50))}>{T.record[lang]}</button>
        <button type="button" className={ghost} onClick={() => setValues(defaults(sim))}><RotateCcwIcon className="size-3.5" aria-hidden="true" />{T.reset[lang]}</button>
      </div>
      {rows.length ? (
        <div className="space-y-2">
          <div className="max-h-52 overflow-auto rounded-xl border border-white/10">
            <table className="w-full text-left text-[12px]">
              <thead className="sticky top-0 bg-[#0d1220] text-slate-300"><tr>{columns.map((c) => <th key={c.key} className="px-2 py-1.5 font-semibold">{c.head}</th>)}</tr></thead>
              <tbody className="font-mono text-slate-100">{rows.map((row, n) => <tr key={n} className="border-t border-white/10">{columns.map((c) => <td key={c.key} className="px-2 py-1">{fmt(row[c.key])}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <div className="flex gap-2">
            <button type="button" className={ghost} onClick={download}><DownloadIcon className="size-3.5" aria-hidden="true" />{T.csv[lang]}</button>
            <button type="button" className={ghost} onClick={() => setRows([])}>{T.clear[lang]}</button>
          </div>
        </div>
      ) : null}
      <section className="space-y-2">
        <h2 className="text-sm font-extrabold text-white">{T.graph[lang]}</h2>
        {sim.inputs.length > 1 ? <Choice label={T.axis[lang]} value={axis} options={sim.inputs.map((x) => ({ value: x.key, label: x.label[lang] }))} onChange={setAxis} /> : null}
        <Graph sim={sim} values={values} axis={axis} />
      </section>
      {goal ? (
        <section className={cn("rounded-2xl border p-3", won ? "border-blue-300 bg-blue-500/15" : "border-amber-300/40 bg-amber-400/10")}>
          <h2 className="flex items-center gap-2 text-sm font-extrabold text-white"><TargetIcon className="size-4" aria-hidden="true" />{T.challenge[lang]}</h2>
          <p className="mt-1 text-[13px] text-slate-200" role="status">
            {T.reach[lang]}: <b className="whitespace-nowrap">{sim.outputs[0].label[lang]} ≈ {withUnit(goal.target, sim.outputs[0].unit)}</b>
            {won ? <b className="ml-2 text-blue-300">✓ {T.done[lang]}</b> : null}
          </p>
        </section>
      ) : null}
    </>
  );
}

function SimView({ sim, children }: { sim: Sim } & React.ComponentProps<Experiment["View"]>) {
  const lang = asLang(useLocale());
  const [values, setValues] = React.useState(() => defaults(sim));
  const r = results(sim, values);
  const scene = sim.scene(values, r);
  const steps = lesson(sim, values, lang);
  const symbols = [...sim.inputs, ...sim.outputs].map((x) => x.label[lang] + (x.unit ? ` (${x.unit})` : "")).join(", ");
  const ready = [
    { q: T.qFormula[lang], a: `${sim.formula}\n${sim.law[lang]}` },
    { q: T.qNow[lang], a: steps[3] },
    { q: T.qTrend[lang], a: sim.inputs.map((x) => `“${x.label[lang]}” ↑ → “${sim.outputs[0].label[lang]}”: ${trendText(trend(sim, x.key, values))[lang].toLowerCase()}`).join("\n") },
  ];
  const context = `${sim.title[lang]}. ${sim.formula}. ${sim.law[lang]} ${symbols}. ${steps[3]}`;

  return children(
    <>
      <FlatBoard key={sim.id} formula={sim.formula} label={`${sim.title[lang]}. ${steps[3]}`} draw={SCENES[scene.kind] as Draw<object>} params={scene.params} animated={!STILL.has(scene.kind)} />
      <TeacherBar steps={steps} />
    </>,
    <>
      <SimPanel sim={sim} values={values} setValues={setValues} />
      <AskTeacher ready={ready} context={context} />
    </>
  );
}

export const simExperiment = (sim: Sim): Experiment => ({
  id: sim.id,
  title: sim.title,
  goal: { uz: sim.formula, ru: sim.formula, en: sim.formula },
  questions: questions(sim),
  hasTeacher: true,
  View: function View({ children }) {
    return <SimView sim={sim}>{children}</SimView>;
  },
});
