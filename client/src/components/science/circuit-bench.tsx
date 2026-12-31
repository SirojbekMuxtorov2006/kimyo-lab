"use client";

import { ArrowLeftRightIcon, EraserIcon, MousePointerClickIcon, Trash2Icon, TriangleAlertIcon } from "lucide-react";
import { useLocale } from "next-intl";
import * as React from "react";
import { LogoMark } from "@/components/shared/logo";
import { Link } from "@/i18n/navigation";
import { type Part, type PartKind, solveCircuit } from "@/lib/science/circuit";
import { asLang } from "@/lib/science/i18n";
import { cn } from "@/lib/utils";
import { ExperimentMenu } from "./experiment-menu";
import { SubjectSwitcher } from "./subject-switcher";

const TEXT = {
  uz: { title: "Elektr zanjiri stoli", hint: "Jihozni tanlang, keyin stoldagi ikki nuqta orasini bosing.", select: "Tanlash", erase: "O‘chirish", clear: "Stolni tozalash", series: "Ketma-ket", parallel: "Parallel", presets: "Tayyor sxemalar", wire: "Sim", battery: "Batareya", resistor: "Rezistor", lamp: "Lampa", switch: "Kalit", ammeter: "Ampermetr", voltmeter: "Voltmetr", short: "Qisqa tutashuv! Zanjirga lampa yoki rezistor qo‘shing.", readings: "O‘lchovlar", volts: "Kuchlanish", ohms: "Qarshilik", current: "Tok", power: "Quvvat", flip: "Qutblarni almashtirish", open: "Ochiq", closed: "Yopiq", toggle: "Kalitni bosish", remove: "Olib tashlash", none: "Qiymatini ko‘rish uchun «Tanlash» bilan jihozni bosing.", tip: "Ampermetr zanjirga ketma-ket, voltmetr o‘lchanayotgan qismga parallel ulanadi. Batareyaning ichki qarshiligi 0,5 Ω.", empty: "bo‘sh joy" },
  ru: { title: "Стол электрических цепей", hint: "Выберите деталь и нажмите между двумя точками на столе.", select: "Выбрать", erase: "Ластик", clear: "Очистить стол", series: "Последовательно", parallel: "Параллельно", presets: "Готовые схемы", wire: "Провод", battery: "Батарея", resistor: "Резистор", lamp: "Лампа", switch: "Ключ", ammeter: "Амперметр", voltmeter: "Вольтметр", short: "Короткое замыкание! Добавьте в цепь лампу или резистор.", readings: "Измерения", volts: "Напряжение", ohms: "Сопротивление", current: "Ток", power: "Мощность", flip: "Поменять полюса", open: "Разомкнут", closed: "Замкнут", toggle: "Переключить", remove: "Убрать", none: "Чтобы увидеть значения, нажмите на деталь в режиме «Выбрать».", tip: "Амперметр включают последовательно, вольтметр параллельно участку. Внутреннее сопротивление батареи 0,5 Ω.", empty: "пустое место" },
  en: { title: "Circuit workbench", hint: "Pick a part, then click between two points on the bench.", select: "Select", erase: "Erase", clear: "Clear the bench", series: "Series", parallel: "Parallel", presets: "Ready circuits", wire: "Wire", battery: "Battery", resistor: "Resistor", lamp: "Lamp", switch: "Switch", ammeter: "Ammeter", voltmeter: "Voltmeter", short: "Short circuit! Add a lamp or a resistor to the loop.", readings: "Readings", volts: "Voltage", ohms: "Resistance", current: "Current", power: "Power", flip: "Swap the poles", open: "Open", closed: "Closed", toggle: "Toggle switch", remove: "Remove", none: "Use “Select” and click a part to see its values.", tip: "An ammeter goes in series, a voltmeter in parallel with what it measures. The battery has 0.5 Ω inside.", empty: "empty slot" },
};

const COLS = 6;
const ROWS = 4;
const GAP = 120;
const PAD = 40;
const KINDS: PartKind[] = ["wire", "battery", "resistor", "lamp", "switch", "ammeter", "voltmeter"];
const DEFAULTS: Record<PartKind, number> = { wire: 0, battery: 9, resistor: 10, lamp: 10, switch: 0, ammeter: 0, voltmeter: 0 };

const point = (node: number) => ({ x: PAD + (node % COLS) * GAP, y: PAD + Math.floor(node / COLS) * GAP });
const EDGES = Array.from({ length: COLS * ROWS }, (_, n) => [
  ...(n % COLS < COLS - 1 ? [[n, n + 1]] : []),
  ...(n < COLS * (ROWS - 1) ? [[n, n + COLS]] : []),
]).flat() as [number, number][];

const make = (kind: PartKind, a: number, b: number, value = DEFAULTS[kind]): Part => ({ id: `${Math.min(a, b)}-${Math.max(a, b)}`, kind, a, b, value, closed: kind === "switch" ? true : undefined });

// nodes are numbered row by row, six to a row
const SERIES: Part[] = [make("battery", 13, 7), make("switch", 7, 8), make("lamp", 8, 9), make("ammeter", 9, 10), make("wire", 10, 16), make("wire", 16, 15), make("resistor", 15, 14), make("wire", 14, 13)];
const PARALLEL: Part[] = [make("battery", 13, 7), make("switch", 7, 8), make("wire", 8, 9), make("lamp", 9, 15), make("wire", 9, 10), make("lamp", 10, 16), make("wire", 16, 15), make("ammeter", 15, 14), make("wire", 14, 13)];

const number = (v: number) => (Math.abs(v) < 0.005 ? "0" : Math.abs(v).toFixed(2));

function Symbol({ part, glow }: { part: Part; glow: number }) {
  const stroke = "stroke-slate-100";
  if (part.kind === "battery")
    return (
      <>
        <rect x={-26} y={-22} width={52} height={44} rx={8} className="fill-[#141b2e]" />
        <path d="M-7 -11V11" className={stroke} strokeWidth={7} />
        <path d="M8 -20V20" className="stroke-amber-300" strokeWidth={4} />
        <text x={18} y={-10} className="fill-amber-300 text-[15px] font-black">+</text>
      </>
    );
  if (part.kind === "resistor")
    return <rect x={-28} y={-12} width={56} height={24} rx={4} className="fill-amber-900 stroke-amber-300" strokeWidth={3} />;
  if (part.kind === "lamp")
    return (
      <>
        {glow > 0 ? <circle r={24 + glow * 34} fill="#fde047" opacity={0.12 + glow * 0.3} /> : null}
        <circle r={20} fill={glow > 0 ? `rgb(253 224 71 / ${0.25 + glow * 0.75})` : "#141b2e"} className="stroke-amber-200" strokeWidth={3} />
        <path d="M-12 -12L12 12M12 -12L-12 12" className="stroke-slate-500" strokeWidth={2.5} />
      </>
    );
  if (part.kind === "switch")
    return (
      <>
        <rect x={-26} y={-20} width={52} height={40} className="fill-[#141b2e]" />
        <path d={part.closed ? "M-22 0H22" : "M-22 0L18 -22"} className="stroke-emerald-300" strokeWidth={5} strokeLinecap="round" />
        <circle cx={-22} r={5} className="fill-emerald-300" />
        <circle cx={22} r={5} className="fill-emerald-300" />
      </>
    );
  if (part.kind === "ammeter" || part.kind === "voltmeter")
    return <circle r={22} className={cn("fill-[#141b2e]", part.kind === "ammeter" ? "stroke-sky-400" : "stroke-fuchsia-400")} strokeWidth={4} />;
  return null;
}

export function CircuitBench() {
  const lang = asLang(useLocale());
  const t = TEXT[lang];
  const [parts, setParts] = React.useState<Part[]>(SERIES);
  const [tool, setTool] = React.useState<PartKind | "select" | "erase">("select");
  const [picked, setPicked] = React.useState<string | null>(null);
  const { readings, short } = React.useMemo(() => solveCircuit(parts), [parts]);
  const selected = parts.find((p) => p.id === picked);

  const change = (id: string, patch: Partial<Part>) => setParts((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const remove = (id: string) => setParts((list) => list.filter((p) => p.id !== id));

  function press(a: number, b: number) {
    const id = `${a}-${b}`;
    const there = parts.find((p) => p.id === id);
    if (tool === "erase") return remove(id);
    if (tool === "select") {
      if (!there) return;
      if (there.kind === "switch") change(id, { closed: !there.closed });
      return setPicked(id);
    }
    // a vertical battery gets its + on top
    const next = make(tool, a, b);
    if (tool === "battery" && b - a === COLS) [next.a, next.b] = [b, a];
    setParts((list) => [...list.filter((p) => p.id !== id), next]);
    setPicked(id);
  }

  const load = (list: Part[]) => {
    setParts(list);
    setPicked(null);
    setTool("select");
  };

  const toolButton = (active: boolean) =>
    cn("flex shrink-0 items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left text-[13px] font-bold transition-colors", active ? "border-blue-400 bg-blue-600 text-white" : "border-white/10 bg-white/5 text-slate-200 hover:bg-white/10");
  const chip = "rounded-full border border-white/15 px-3 py-1.5 text-[12.5px] font-bold text-slate-200 hover:bg-white/10";

  return (
    <div className="flex min-h-dvh flex-col bg-[#0d1220] text-slate-100 lg:h-dvh lg:overflow-hidden">
      <header className="flex shrink-0 items-center gap-3 border-b border-white/10 px-3 py-2.5">
        <Link href="/" aria-label="3lab" className="shrink-0"><LogoMark /></Link>
        <SubjectSwitcher current="physics" />
        <h1 className="min-w-0 truncate text-[15px] font-black max-sm:sr-only">{t.title}</h1>
        <div className="ml-auto"><ExperimentMenu subject="physics" /></div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[210px_minmax(0,1fr)_320px]">
        <div className="flex gap-2 overflow-x-auto border-white/10 p-3 lg:flex-col lg:overflow-y-auto lg:border-r" role="toolbar" aria-label={t.title}>
          <button type="button" aria-pressed={tool === "select"} onClick={() => setTool("select")} className={toolButton(tool === "select")}>
            <MousePointerClickIcon className="size-5" aria-hidden="true" />{t.select}
          </button>
          {KINDS.map((kind) => (
            <button key={kind} type="button" aria-pressed={tool === kind} onClick={() => setTool(kind)} className={toolButton(tool === kind)}>
              <svg viewBox="-30 -26 60 52" className="h-6 w-7 shrink-0" aria-hidden="true">
                <path d="M-30 0H30" className="stroke-slate-400" strokeWidth={4} />
                <Symbol part={make(kind, 0, 1)} glow={0} />
              </svg>
              {t[kind]}
            </button>
          ))}
          <button type="button" aria-pressed={tool === "erase"} onClick={() => setTool("erase")} className={toolButton(tool === "erase")}>
            <EraserIcon className="size-5" aria-hidden="true" />{t.erase}
          </button>
        </div>

        <main className="flex min-h-0 min-w-0 flex-col gap-2 p-3">
          <p className="text-center text-[13px] font-semibold text-blue-200">{t.hint}</p>
          {short ? (
            <p role="alert" className="flex items-center justify-center gap-2 rounded-xl bg-red-500/20 px-3 py-2 text-[13px] font-bold text-red-200">
              <TriangleAlertIcon className="size-4" aria-hidden="true" />{t.short}
            </p>
          ) : null}
          <div className="min-h-0 flex-1 overflow-x-auto rounded-3xl border border-white/10 bg-[#141b2e]">
            <svg viewBox={`0 0 ${PAD * 2 + GAP * (COLS - 1)} ${PAD * 2 + GAP * (ROWS - 1)}`} className="h-full max-h-[70dvh] w-full min-w-[560px] lg:max-h-none">
              {EDGES.map(([a, b]) => {
                const id = `${a}-${b}`;
                const part = parts.find((p) => p.id === id);
                const from = point(part?.a ?? a);
                const to = point(part?.b ?? b);
                const reading = part ? readings[id] : undefined;
                const current = reading?.current ?? 0;
                const angle = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
                const middle = `translate(${(from.x + to.x) / 2} ${(from.y + to.y) / 2})`;
                const glow = part?.kind === "lamp" ? Math.min(1, (current * current * part.value) / 8) : 0;
                const meter = part?.kind === "ammeter" ? `${number(current)} A` : part?.kind === "voltmeter" ? `${number(reading!.voltage)} V` : null;
                const label = part?.kind === "battery" ? `${part.value} V` : part?.kind === "resistor" || part?.kind === "lamp" ? `${part.value} Ω` : null;
                return (
                  <g key={id} role="button" tabIndex={0} aria-label={`${part ? t[part.kind] : t.empty} ${a}-${b}`} className="group cursor-pointer outline-none" onClick={() => press(a, b)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), press(a, b))}>
                    <path d={`M${from.x} ${from.y}L${to.x} ${to.y}`} stroke="transparent" strokeWidth={46} />
                    <path d={`M${from.x} ${from.y}L${to.x} ${to.y}`} className={cn(part ? (picked === id ? "stroke-blue-400" : "stroke-slate-400") : "stroke-transparent group-hover:stroke-blue-400/50 group-focus-visible:stroke-blue-400")} strokeWidth={part ? 6 : 10} strokeLinecap="round" strokeDasharray={part ? undefined : "4 14"} />
                    {part && Math.abs(current) > 0.005 && part.kind !== "voltmeter" ? (
                      <path d={current > 0 ? `M${from.x} ${from.y}L${to.x} ${to.y}` : `M${to.x} ${to.y}L${from.x} ${from.y}`} className="stroke-amber-300 motion-reduce:hidden" strokeWidth={4} strokeLinecap="round" strokeDasharray="1 23">
                        <animate attributeName="stroke-dashoffset" from={24} to={0} dur={`${Math.max(0.15, Math.min(2.5, 0.6 / Math.abs(current)))}s`} repeatCount="indefinite" />
                      </path>
                    ) : null}
                    {part ? (
                      <>
                        <g transform={`${middle} rotate(${angle})`}><Symbol part={part} glow={glow} /></g>
                        <g transform={middle}>
                          {part.kind === "ammeter" || part.kind === "voltmeter" ? <text textAnchor="middle" y={6} className="fill-white text-[17px] font-black">{part.kind === "ammeter" ? "A" : "V"}</text> : null}
                          {meter ? <text textAnchor="middle" y={-30} className="fill-white font-mono text-[17px] font-bold">{meter}</text> : null}
                          {label ? <text textAnchor="middle" y={42} className="fill-slate-300 font-mono text-[14px] font-bold">{label}</text> : null}
                        </g>
                      </>
                    ) : null}
                  </g>
                );
              })}
              {Array.from({ length: COLS * ROWS }, (_, n) => (
                <circle key={n} cx={point(n).x} cy={point(n).y} r={7} className="pointer-events-none fill-slate-500" />
              ))}
            </svg>
          </div>
        </main>

        <aside className="space-y-4 border-white/10 p-3.5 lg:overflow-y-auto lg:border-l">
          <section>
            <h2 className="text-[11.5px] font-bold uppercase tracking-wide text-blue-300">{t.presets}</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className={chip} onClick={() => load(SERIES)}>{t.series}</button>
              <button type="button" className={chip} onClick={() => load(PARALLEL)}>{t.parallel}</button>
              <button type="button" className={chip} onClick={() => load([])}>{t.clear}</button>
            </div>
          </section>

          <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-3.5" aria-live="polite">
            <h2 className="text-[11.5px] font-bold uppercase tracking-wide text-blue-300">{t.readings}</h2>
            {selected ? (
              <>
                <p className="mt-1 text-lg font-black">{t[selected.kind]}</p>
                <dl className="mt-2 grid grid-cols-3 gap-2 text-center">
                  {[[t.volts, `${number(readings[selected.id].voltage)} V`], [t.current, `${number(readings[selected.id].current)} A`], [t.power, `${number(readings[selected.id].voltage * readings[selected.id].current)} W`]].map(([name, value]) => (
                    <div key={name} className="rounded-xl bg-white/5 p-2">
                      <dt className="truncate text-[10.5px] text-slate-400">{name}</dt>
                      <dd className="font-mono text-[14px] font-bold">{value}</dd>
                    </div>
                  ))}
                </dl>
                {selected.kind === "battery" || selected.kind === "resistor" || selected.kind === "lamp" ? (
                  <label className="mt-3 block text-[13px] font-semibold">
                    <span className="flex justify-between">
                      {selected.kind === "battery" ? t.volts : t.ohms}
                      <span className="font-mono text-blue-300">{selected.value} {selected.kind === "battery" ? "V" : "Ω"}</span>
                    </span>
                    <input type="range" min={1} max={selected.kind === "battery" ? 24 : 100} value={selected.value} onChange={(e) => change(selected.id, { value: Number(e.target.value) })} className="mt-1.5 w-full" />
                  </label>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-2">
                  {selected.kind === "battery" ? (
                    <button type="button" className={cn(chip, "inline-flex items-center gap-1.5")} onClick={() => change(selected.id, { a: selected.b, b: selected.a })}><ArrowLeftRightIcon className="size-3.5" aria-hidden="true" />{t.flip}</button>
                  ) : null}
                  {selected.kind === "switch" ? (
                    <button type="button" className={chip} onClick={() => change(selected.id, { closed: !selected.closed })}>{t.toggle}: {selected.closed ? t.closed : t.open}</button>
                  ) : null}
                  <button type="button" className={cn(chip, "inline-flex items-center gap-1.5 text-red-300")} onClick={() => remove(selected.id)}><Trash2Icon className="size-3.5" aria-hidden="true" />{t.remove}</button>
                </div>
              </>
            ) : (
              <p className="mt-2 text-[13px] text-slate-300">{t.none}</p>
            )}
          </section>
          <p className="text-[12px] leading-relaxed text-slate-400">{t.tip}</p>
        </aside>
      </div>
    </div>
  );
}
