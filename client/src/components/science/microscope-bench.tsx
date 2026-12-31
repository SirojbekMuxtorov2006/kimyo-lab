"use client";

import { ArrowDownIcon, ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon, DropletIcon, ShuffleIcon } from "lucide-react";
import { useLocale } from "next-intl";
import * as React from "react";
import { LogoMark } from "@/components/shared/logo";
import { Link } from "@/i18n/navigation";
import { asLang, type L } from "@/lib/science/i18n";
import { blurPixels, fieldDiameter, type Objective, OBJECTIVES, totalMagnification } from "@/lib/science/microscope";
import { cn } from "@/lib/utils";
import { ExperimentMenu } from "./experiment-menu";
import { SubjectSwitcher } from "./subject-switcher";

const TEXT = {
  uz: { title: "Mikroskop stoli", slides: "Preparatlar", objective: "Obyektiv", focus: "Fokus", light: "Yorug‘lik", stain: "Bo‘yash", stainOff: "Bo‘yalmagan", stainOn: "Bo‘yalgan", oil: "Immersion moy", stage: "Stolchani surish", scale: "Shkala chizig‘i", field: "Ko‘rish maydoni", total: "Umumiy kattalashtirish", see: "Nima ko‘rinadi", blurred: "Tasvir xira: fokusni buring.", needOil: "100× obyektiv uchun immersion moy tomizing.", hint: "Kichik kattalashtirishdan boshlang, fokuslang, keyin kattasiga o‘ting.", newSpot: "Boshqa joy" },
  ru: { title: "Стол микроскопа", slides: "Препараты", objective: "Объектив", focus: "Фокус", light: "Свет", stain: "Окраска", stainOff: "Без окраски", stainOn: "Окрашен", oil: "Иммерсионное масло", stage: "Двигать столик", scale: "Масштабная линия", field: "Поле зрения", total: "Общее увеличение", see: "Что видно", blurred: "Изображение размыто: покрутите фокус.", needOil: "Для объектива 100× капните иммерсионное масло.", hint: "Начните с малого увеличения, наведите резкость, затем переходите к большему.", newSpot: "Другое место" },
  en: { title: "Microscope bench", slides: "Slides", objective: "Objective", focus: "Focus", light: "Light", stain: "Stain", stainOff: "Unstained", stainOn: "Stained", oil: "Immersion oil", stage: "Move the stage", scale: "Scale bar", field: "Field of view", total: "Total magnification", see: "What you can see", blurred: "The image is blurred: turn the focus.", needOil: "Put a drop of immersion oil on for the 100× objective.", hint: "Start at low power, focus, then move up.", newSpot: "Another spot" },
};

// small deterministic scatter so a slide looks the same every time
const rnd = (i: number) => {
  const x = Math.sin(i * 91.7 + 13.1) * 43758.5453;
  return x - Math.floor(x);
};
const many = (n: number) => Array.from({ length: n }, (_, i) => i);

interface Slide {
  id: string;
  name: L;
  stain: L;
  /** Focus position at which this slide is sharp. */
  sharp: number;
  tile: [number, number];
  draw: (stained: boolean) => React.ReactNode;
  /** Structures and the lowest objective that shows them. */
  parts: { name: L; from: Objective; stained?: boolean }[];
}

const l = (uz: string, ru: string, en: string): L => ({ uz, ru, en });

const SLIDES: Slide[] = [
  {
    id: "onion", name: l("Piyoz po‘sti", "Кожица лука", "Onion skin"), stain: l("yod eritmasi", "раствор йода", "iodine"), sharp: 62, tile: [600, 240],
    draw: (s) => many(4).flatMap((row) => many(3).map((col) => {
      const x = col * 300 - (row % 2) * 150 + 0.1;
      const y = row * 60;
      return (
        <g key={`${row}-${col}`}>
          <rect x={x} y={y} width={300} height={60} fill={s ? "#f3d9a0" : "#dfe8df"} stroke={s ? "#9a6b1f" : "#8fa39a"} strokeWidth={4} />
          <ellipse cx={x + 60 + rnd(row * 7 + col) * 180} cy={y + 30} rx={13} ry={10} fill={s ? "#8a4b10" : "#c5d3c9"} />
        </g>
      );
    })),
    parts: [{ name: l("Hujayra devori", "Клеточная стенка", "Cell wall"), from: 4 }, { name: l("Yadro", "Ядро", "Nucleus"), from: 10, stained: true }, { name: l("Sitoplazma", "Цитоплазма", "Cytoplasm"), from: 40 }],
  },
  {
    id: "cheek", name: l("Og‘iz epiteliysi", "Эпителий щеки", "Cheek cells"), stain: l("metilen ko‘ki", "метиленовый синий", "methylene blue"), sharp: 38, tile: [360, 360],
    draw: (s) => many(16).map((i) => {
      const x = 45 + (i % 4) * 90 + (rnd(i) - 0.5) * 30;
      const y = 45 + Math.floor(i / 4) * 90 + (rnd(i + 50) - 0.5) * 30;
      const points = many(8).map((k) => { const r = 22 + rnd(i * 9 + k) * 12; return `${x + r * Math.cos((k * Math.PI) / 4)},${y + r * Math.sin((k * Math.PI) / 4)}`; }).join(" ");
      return (
        <g key={i}>
          <polygon points={points} fill={s ? "#b9d3f5" : "#e4e6e2"} stroke={s ? "#4a72b5" : "#a6aca6"} strokeWidth={1.5} />
          <circle cx={x} cy={y} r={6} fill={s ? "#1d3f8f" : "#c3c8c1"} />
          {many(7).map((k) => <circle key={k} cx={x + (rnd(i + k * 3) - 0.5) * 34} cy={y + (rnd(i * 2 + k) - 0.5) * 34} r={1} fill={s ? "#3c5fa8" : "#b4b9b2"} />)}
        </g>
      );
    }),
    parts: [{ name: l("Hujayra", "Клетка", "Cell"), from: 10 }, { name: l("Yadro", "Ядро", "Nucleus"), from: 10, stained: true }, { name: l("Sitoplazma donachalari", "Гранулы цитоплазмы", "Cytoplasm granules"), from: 40 }],
  },
  {
    id: "blood", name: l("Qon surtmasi", "Мазок крови", "Blood smear"), stain: l("Romanovskiy bo‘yog‘i", "краска Романовского", "Romanowsky stain"), sharp: 55, tile: [80, 80],
    draw: (s) => (
      <>
        {many(60).map((i) => {
          const x = 5 + (i % 8) * 10 + (rnd(i) - 0.5) * 3;
          const y = 5 + Math.floor(i / 8) * 10 + (rnd(i + 9) - 0.5) * 3;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={3.75} fill={s ? "#e2868c" : "#e8d9cf"} />
              <circle cx={x} cy={y} r={1.6} fill={s ? "#f2bdbf" : "#f1ebe4"} />
            </g>
          );
        })}
        <circle cx={36} cy={75} r={6} fill={s ? "#d9d0ee" : "#e6e3df"} />
        {s ? <path d="M33 73q3-4 5 0t2 4q-3 2-4-1t-3-3" fill="#4b2a86" /> : null}
        {many(9).map((i) => <circle key={i} cx={66 + rnd(i) * 12} cy={70 + rnd(i + 4) * 8} r={1.1} fill={s ? "#7b5aa6" : "#d6d0cc"} />)}
      </>
    ),
    parts: [{ name: l("Eritrotsitlar", "Эритроциты", "Red blood cells"), from: 40 }, { name: l("Leykotsit yadrosi", "Ядро лейкоцита", "White cell nucleus"), from: 40, stained: true }, { name: l("Trombotsitlar", "Тромбоциты", "Platelets"), from: 100 }],
  },
  {
    id: "elodea", name: l("Elodeya bargi", "Лист элодеи", "Elodea leaf"), stain: l("yod eritmasi", "раствор йода", "iodine"), sharp: 46, tile: [300, 80],
    draw: (s) => many(2).flatMap((row) => many(4).map((col) => {
      const x = col * 100 - (row % 2) * 50 + 0.1;
      const y = row * 40;
      return (
        <g key={`${row}-${col}`}>
          <rect x={x} y={y} width={100} height={40} fill="#d8efcf" stroke="#4f7d45" strokeWidth={2.5} />
          {many(14).map((i) => <ellipse key={i} cx={x + 8 + (i % 7) * 14 + rnd(i + row + col) * 3} cy={y + (i < 7 ? 8 : 32)} rx={3.6} ry={2.6} fill={s ? "#3b4a1f" : "#3f9b2f"} />)}
        </g>
      );
    })),
    parts: [{ name: l("Hujayra devori", "Клеточная стенка", "Cell wall"), from: 10 }, { name: l("Xloroplastlar", "Хлоропласты", "Chloroplasts"), from: 40 }, { name: l("Markaziy vakuol", "Центральная вакуоль", "Central vacuole"), from: 40 }],
  },
  {
    id: "yeast", name: l("Achitqi", "Дрожжи", "Yeast"), stain: l("metilen ko‘ki", "метиленовый синий", "methylene blue"), sharp: 70, tile: [60, 60],
    draw: (s) => many(16).map((i) => {
      const x = 8 + (i % 4) * 15 + (rnd(i + 2) - 0.5) * 5;
      const y = 8 + Math.floor(i / 4) * 15 + (rnd(i + 7) - 0.5) * 5;
      return (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={3.2} ry={2.6} fill={s ? "#bcd6f2" : "#e7e2cf"} stroke="#7d8a94" strokeWidth={0.35} />
          {i % 3 === 0 ? <ellipse cx={x + 3.6} cy={y - 1.6} rx={1.7} ry={1.4} fill={s ? "#bcd6f2" : "#e7e2cf"} stroke="#7d8a94" strokeWidth={0.35} /> : null}
          <circle cx={x - 0.6} cy={y} r={0.9} fill={s ? "#24509b" : "#cfc9b4"} />
        </g>
      );
    }),
    parts: [{ name: l("Achitqi hujayrasi", "Клетка дрожжей", "Yeast cell"), from: 40 }, { name: l("Kurtaklanish", "Почкование", "Budding"), from: 40 }, { name: l("Yadro", "Ядро", "Nucleus"), from: 100, stained: true }],
  },
  {
    id: "bacteria", name: l("Bakteriyalar", "Бактерии", "Bacteria"), stain: l("Gram bo‘yog‘i", "краска по Граму", "Gram stain"), sharp: 30, tile: [30, 30],
    draw: (s) => many(36).map((i) => {
      const x = 2.5 + (i % 6) * 5 + (rnd(i) - 0.5) * 2;
      const y = 2.5 + Math.floor(i / 6) * 5 + (rnd(i + 3) - 0.5) * 2;
      const round = i % 4 === 0;
      const fill = s ? (round ? "#5b2a8c" : "#d0527a") : "#b9bfb8";
      return round
        ? <g key={i}>{many(3).map((k) => <circle key={k} cx={x + k * 0.9} cy={y + (k % 2) * 0.5} r={0.5} fill={fill} />)}</g>
        : <rect key={i} x={x} y={y} width={2.2} height={0.7} rx={0.35} fill={fill} transform={`rotate(${rnd(i + 11) * 180} ${x} ${y})`} />;
    }),
    parts: [{ name: l("Bakteriya koloniyasi (nuqtalar)", "Скопления бактерий (точки)", "Bacteria as dots"), from: 40, stained: true }, { name: l("Tayoqchalar (batsilla)", "Палочки (бациллы)", "Rods (bacilli)"), from: 100 }, { name: l("Sharsimonlar (kokk)", "Шаровидные (кокки)", "Spheres (cocci)"), from: 100 }],
  },
];

/** A round length that fits about a quarter of the field. */
const scaleBar = (diameter: number) => [2000, 1000, 500, 200, 100, 50, 20, 10].find((v) => v <= diameter / 3) ?? 10;

export function MicroscopeBench() {
  const lang = asLang(useLocale());
  const t = TEXT[lang];
  const [slideId, setSlideId] = React.useState(SLIDES[0].id);
  const [objective, setObjective] = React.useState<Objective>(4);
  const [focus, setFocus] = React.useState(20);
  const [light, setLight] = React.useState(75);
  const [stained, setStained] = React.useState(false);
  const [oil, setOil] = React.useState(false);
  const [at, setAt] = React.useState({ x: 0, y: 0 });
  const drag = React.useRef<{ x: number; y: number } | null>(null);
  const slide = SLIDES.find((s) => s.id === slideId)!;
  const diameter = fieldDiameter(objective);
  const blur = blurPixels(focus, slide.sharp, objective, oil);
  const bar = scaleBar(diameter);
  const visible = slide.parts.filter((p) => objective >= p.from && (!p.stained || stained) && blur < 1.5);
  const step = (dx: number, dy: number) => setAt((v) => ({ x: v.x + (dx * diameter) / 5, y: v.y + (dy * diameter) / 5 }));

  const chip = (active: boolean) => cn("rounded-xl border px-3 py-2 text-[13px] font-bold transition-colors", active ? "border-rose-400 bg-rose-600 text-white" : "border-white/10 bg-white/5 text-slate-200 hover:bg-white/10");
  const heading = "text-[11.5px] font-bold uppercase tracking-wide text-rose-300";
  const slider = (label: string, value: number, set: (v: number) => void) => (
    <label className="block text-[13px] font-semibold">
      <span className="flex justify-between">{label}<span className="font-mono text-rose-300">{value}</span></span>
      <input type="range" min={0} max={100} value={value} onChange={(e) => set(Number(e.target.value))} className="mt-1 w-full" />
    </label>
  );

  return (
    <div className="flex min-h-dvh flex-col bg-[#0d1220] text-slate-100 lg:h-dvh lg:overflow-hidden">
      <header className="flex shrink-0 items-center gap-3 border-b border-white/10 px-3 py-2.5">
        <Link href="/" aria-label="3lab" className="shrink-0"><LogoMark /></Link>
        <SubjectSwitcher current="biology" />
        <h1 className="min-w-0 truncate text-[15px] font-black max-sm:sr-only">{t.title}</h1>
        <div className="ml-auto"><ExperimentMenu subject="biology" /></div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[210px_minmax(0,1fr)_320px]">
        <div className="min-w-0 border-white/10 p-3 lg:overflow-y-auto lg:border-r">
          <h2 className={heading}>{t.slides}</h2>
          <div className="mt-2 flex gap-2 overflow-x-auto lg:flex-col">
            {SLIDES.map((s) => (
              <button key={s.id} type="button" aria-pressed={s.id === slideId} className={cn(chip(s.id === slideId), "shrink-0 text-left")} onClick={() => { setSlideId(s.id); setStained(false); setAt({ x: 0, y: 0 }); setObjective(4); }}>
                {s.name[lang]}
              </button>
            ))}
          </div>
        </div>

        <main className="flex min-h-0 min-w-0 flex-col items-center gap-3 p-3">
          <p className="text-center text-[13px] font-semibold text-rose-200" role="status">{objective === 100 && !oil ? t.needOil : blur >= 1.5 ? t.blurred : t.hint}</p>
          <div className="relative aspect-square w-full max-w-[min(100%,calc(100dvh-13rem))] min-w-0" style={{ containerType: "inline-size" }}>
            <div
              className="h-full w-full cursor-grab touch-none overflow-hidden rounded-full border-[10px] border-[#20283d] bg-white shadow-[0_0_60px_rgba(244,63,94,0.18)] active:cursor-grabbing"
              onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
              onPointerMove={(e) => {
                const from = drag.current;
                if (!from) return;
                const perPixel = diameter / e.currentTarget.clientWidth;
                drag.current = { x: e.clientX, y: e.clientY };
                setAt((v) => ({ x: v.x - (e.clientX - from.x) * perPixel, y: v.y - (e.clientY - from.y) * perPixel }));
              }}
            >
              <svg viewBox={`${at.x - diameter / 2} ${at.y - diameter / 2} ${diameter} ${diameter}`} className="h-full w-full" style={{ filter: `blur(${blur}px) brightness(${0.25 + (light / 100) * 1.05})` }} role="img" aria-label={`${slide.name[lang]}, ${totalMagnification(objective)}×`}>
                <defs>
                  <pattern id="specimen" patternUnits="userSpaceOnUse" width={slide.tile[0]} height={slide.tile[1]}>{slide.draw(stained)}</pattern>
                </defs>
                <rect x={at.x - diameter} y={at.y - diameter} width={diameter * 2} height={diameter * 2} fill="#eef0ea" />
                <rect x={at.x - diameter} y={at.y - diameter} width={diameter * 2} height={diameter * 2} fill="url(#specimen)" />
              </svg>
            </div>
            <div className="pointer-events-none absolute bottom-[12%] left-1/2 -translate-x-1/2 text-center" aria-label={t.scale}>
              <div className="mx-auto h-1.5 rounded bg-slate-900 ring-2 ring-white" style={{ width: `${(bar / diameter) * 100}cqw`, minWidth: 24 }} />
              <span className="rounded bg-white/90 px-1.5 font-mono text-[12px] font-bold text-slate-900">{bar >= 1000 ? `${bar / 1000} mm` : `${bar} µm`}</span>
            </div>
          </div>
        </main>

        <aside className="space-y-4 border-white/10 p-3.5 lg:overflow-y-auto lg:border-l">
          <section>
            <h2 className={heading}>{t.objective}</h2>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {OBJECTIVES.map((o) => <button key={o} type="button" aria-pressed={o === objective} className={chip(o === objective)} onClick={() => setObjective(o)}>{o}×</button>)}
            </div>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-center">
              {[[t.total, `${totalMagnification(objective)}×`], [t.field, diameter >= 1000 ? `${diameter / 1000} mm` : `${diameter} µm`]].map(([name, value]) => (
                <div key={name} className="rounded-xl bg-white/5 p-2"><dt className="text-[10.5px] text-slate-400">{name}</dt><dd className="font-mono text-[15px] font-bold">{value}</dd></div>
              ))}
            </dl>
          </section>
          <section className="space-y-3">
            {slider(t.focus, focus, setFocus)}
            {slider(t.light, light, setLight)}
            <div className="flex flex-wrap gap-2">
              <button type="button" aria-pressed={stained} className={chip(stained)} onClick={() => setStained(!stained)}>{stained ? `${t.stainOn}: ${slide.stain[lang]}` : `${t.stain}: ${slide.stain[lang]}`}</button>
              <button type="button" aria-pressed={oil} className={cn(chip(oil), "inline-flex items-center gap-1.5")} onClick={() => setOil(!oil)}><DropletIcon className="size-3.5" aria-hidden="true" />{t.oil}</button>
            </div>
          </section>
          <section>
            <h2 className={heading}>{t.stage}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {([[ArrowLeftIcon, -1, 0, "←"], [ArrowUpIcon, 0, -1, "↑"], [ArrowDownIcon, 0, 1, "↓"], [ArrowRightIcon, 1, 0, "→"]] as const).map(([Icon, dx, dy, name]) => (
                <button key={name} type="button" aria-label={`${t.stage} ${name}`} className={chip(false)} onClick={() => step(dx, dy)}><Icon className="size-4" aria-hidden="true" /></button>
              ))}
              <button type="button" className={cn(chip(false), "inline-flex items-center gap-1.5")} onClick={() => setAt({ x: Math.random() * 3000, y: Math.random() * 3000 })}><ShuffleIcon className="size-4" aria-hidden="true" />{t.newSpot}</button>
            </div>
          </section>
          <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-3.5" aria-live="polite">
            <h2 className={heading}>{t.see}</h2>
            <ul className="mt-2 space-y-1 text-[13px] font-semibold">
              {visible.length ? visible.map((p) => <li key={p.name.en}>• {p.name[lang]}</li>) : <li className="text-slate-400">—</li>}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
