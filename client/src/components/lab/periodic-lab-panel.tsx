"use client";

import * as React from "react";
import { Atom, Calculator, Flame, Plus, Radio, Search, Sparkles } from "lucide-react";
import { elements, formatMass, type ChemicalElement, type ElementCategory } from "@/data/elements";
import {
  ELEMENT_BY_SYMBOL,
  ELEMENT_CATEGORY_UZ,
  ELEMENT_STATE_UZ,
  getElementLabNote,
  getElementValenceInfo,
} from "@/lib/lab/elements-lab";
import { cn } from "@/lib/utils";

type FilterGroup = "all" | "metals" | "nonmetals" | "noble" | "fblock" | "radioactive";

const FILTER_GROUPS: { id: FilterGroup; label: string }[] = [
  { id: "all", label: "Barchasi (118)" },
  { id: "metals", label: "Metallar" },
  { id: "nonmetals", label: "Metallmas va galogen" },
  { id: "noble", label: "Inert gazlar" },
  { id: "fblock", label: "Lantanoid / Aktinoid" },
  { id: "radioactive", label: "Radioaktiv" },
];

const CATEGORY_TILE_DARK: Record<ElementCategory, string> = {
  alkali: "border-rose-400/45 bg-rose-500/20 text-rose-800 dark:text-rose-100 hover:bg-rose-500/35",
  alkaline: "border-orange-400/45 bg-orange-500/20 text-orange-800 dark:text-orange-100 hover:bg-orange-500/35",
  transition: "border-amber-400/40 bg-amber-500/18 text-amber-700 dark:text-amber-100 hover:bg-amber-500/30",
  postTransition: "border-emerald-400/40 bg-emerald-500/18 text-emerald-800 dark:text-emerald-100 hover:bg-emerald-500/30",
  metalloid: "border-teal-400/45 bg-teal-500/20 text-teal-800 dark:text-teal-100 hover:bg-teal-500/35",
  nonmetal: "border-sky-400/45 bg-sky-500/20 text-sky-800 dark:text-sky-100 hover:bg-sky-500/35",
  halogen: "border-sky-400/45 bg-sky-500/22 text-sky-800 dark:text-sky-100 hover:bg-sky-500/35",
  noble: "border-cyan-400/45 bg-cyan-500/20 text-foreground hover:bg-cyan-500/35",
  lanthanide: "border-pink-400/40 bg-pink-500/18 text-pink-800 dark:text-pink-100 hover:bg-pink-500/30",
  actinide: "border-sky-400/40 bg-sky-500/18 text-sky-800 dark:text-sky-100 hover:bg-sky-500/30",
};

function matchesGroup(el: ChemicalElement, group: FilterGroup): boolean {
  if (group === "all") return true;
  if (group === "radioactive") return el.radioactive;
  if (group === "noble") return el.category === "noble";
  if (group === "fblock") return el.category === "lanthanide" || el.category === "actinide";
  if (group === "nonmetals") {
    return el.category === "nonmetal" || el.category === "halogen" || el.category === "metalloid";
  }
  return (
    el.category === "alkali" ||
    el.category === "alkaline" ||
    el.category === "transition" ||
    el.category === "postTransition" ||
    el.category === "lanthanide" ||
    el.category === "actinide"
  );
}

export function ElementDetailCard({
  element,
  inVessel,
  disabled,
  onAddToVessel,
  onBuildProblem,
}: {
  element: ChemicalElement;
  inVessel: boolean;
  disabled?: boolean;
  onAddToVessel: (symbol: string) => void;
  onBuildProblem: (symbol: string) => void;
}) {
  const valence = getElementValenceInfo(element);
  const note = getElementLabNote(element);
  const neutrons = Math.max(0, Math.round(element.atomicMass) - element.atomicNumber);

  return (
    <div className="rounded-2xl border border-[#4CDDB3]/30 bg-card/90 p-3.5 shadow-inner">
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "flex size-14 shrink-0 flex-col items-center justify-center rounded-xl border text-center",
            CATEGORY_TILE_DARK[element.category]
          )}
        >
          <span className="text-[10px] font-bold opacity-80">#{element.atomicNumber}</span>
          <span className="text-[20px] font-black leading-none">{element.symbol}</span>
          <span className="mt-0.5 text-[9.5px] opacity-80">{formatMass(element)}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h4 className="text-[15px] font-bold text-foreground">{element.name.uz}</h4>
            {element.radioactive ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-200">
                <Radio className="size-3" aria-hidden="true" />
                Radioaktiv
              </span>
            ) : null}
          </div>
          <p className="text-[11.5px] text-foreground">
            {ELEMENT_CATEGORY_UZ[element.category]} · {element.period}-davr
            {element.group ? `, ${element.group}-guruh` : ", f-oila"} · {element.block}-blok
          </p>
          <p className="mt-0.5 text-[11.5px] text-muted-foreground">
            {ELEMENT_STATE_UZ[element.state]} · Oksidlanish: <span className="text-foreground">{valence.oxidationStates}</span>
          </p>
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-1.5 text-center text-[11px]">
        <div className="rounded-lg border border-border bg-muted px-2 py-1.5">
          <dt className="text-muted-foreground">p⁺ / e⁻ / n⁰</dt>
          <dd className="mt-0.5 font-mono font-bold text-foreground">
            {element.atomicNumber}/{element.atomicNumber}/{neutrons}
          </dd>
        </div>
        <div className="rounded-lg border border-border bg-muted px-2 py-1.5">
          <dt className="text-muted-foreground">Pog‘onalar</dt>
          <dd className="mt-0.5 truncate font-mono font-bold text-foreground" title={element.shells.join(" · ")}>
            {element.shells.join("·")}
          </dd>
        </div>
        <div className="rounded-lg border border-border bg-muted px-2 py-1.5">
          <dt className="text-muted-foreground">Birikmasi</dt>
          <dd className="mt-0.5 truncate font-mono font-bold text-emerald-800 dark:text-emerald-200">
            {valence.sampleCompound.displayFormula}
          </dd>
        </div>
      </dl>

      <p className="mt-2 rounded-lg bg-muted px-2.5 py-1.5 font-mono text-[11.5px] text-muted-foreground">
        Konfiguratsiya: <span className="text-foreground">{element.electronConfiguration}</span>
      </p>

      <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">{note}</p>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onAddToVessel(element.symbol)}
          disabled={disabled}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00874C] to-[#00874C] px-3 py-2 text-[12.5px] font-bold text-white shadow hover:brightness-110 disabled:opacity-45"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          {inVessel ? "Idishda bor" : "Idishga solish"}
        </button>
        <button
          type="button"
          onClick={() => onBuildProblem(element.symbol)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#4CDDB3]/45 bg-[#4CDDB3]/12 px-3 py-2 text-[12.5px] font-bold text-foreground hover:bg-[#4CDDB3]/22"
        >
          <Calculator className="size-3.5" aria-hidden="true" />
          Masala tuzish
        </button>
      </div>
    </div>
  );
}

/** Sidebar 118-element search + filter + inspector panel. */
export function SidebarElementsExplorer({
  selectedSymbol,
  onSelectSymbol,
  contents,
  busy,
  onAddElement,
  onBuildProblem,
  onOpenFullTable,
}: {
  selectedSymbol: string;
  onSelectSymbol: (symbol: string) => void;
  contents: string[];
  busy: boolean;
  onAddElement: (symbol: string) => void;
  onBuildProblem: (symbol: string) => void;
  onOpenFullTable: () => void;
}) {
  const searchInputId = React.useId();
  const [query, setQuery] = React.useState("");
  const [group, setGroup] = React.useState<FilterGroup>("all");

  const activeElement = ELEMENT_BY_SYMBOL[selectedSymbol] ?? elements[0];

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return elements.filter((el) => {
      if (!matchesGroup(el, group)) return false;
      if (!q) return true;
      return (
        String(el.atomicNumber) === q ||
        el.symbol.toLowerCase().includes(q) ||
        el.name.uz.toLowerCase().includes(q) ||
        el.name.ru.toLowerCase().includes(q) ||
        el.name.en.toLowerCase().includes(q)
      );
    });
  }, [query, group]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-[16px] font-bold text-foreground">118 ta Element</h3>
          <p className="text-[11.5px] text-muted-foreground">Tanlang, idishga soling yoki masala tuzing</p>
        </div>
        <button
          type="button"
          onClick={onOpenFullTable}
          className="inline-flex items-center gap-1 rounded-lg border border-[#4CDDB3]/40 bg-[#4CDDB3]/10 px-2.5 py-1.5 text-[11.5px] font-bold text-foreground hover:bg-[#4CDDB3]/20"
        >
          <Atom className="size-3.5" aria-hidden="true" />
          Katta jadval
        </button>
      </div>

      <search aria-label="118 ta kimyoviy elementni qidirish va saralash" className="space-y-2">
        <div>
          <label htmlFor={searchInputId} className="mb-1 block text-[11.5px] font-semibold text-muted-foreground">
            Element nomi, belgisi yoki Z raqami (1–118)
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              id={searchInputId}
              type="search"
              name="element-query"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Masalan: 26, Fe, Temir, Au, Og…"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              className="w-full rounded-xl border border-border bg-card py-2 pl-8 pr-3 text-[13px] text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>

        <div className="flex gap-1 overflow-x-auto pb-1">
          {FILTER_GROUPS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={group === item.id}
              onClick={() => setGroup(item.id)}
              className={cn(
                "whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors",
                group === item.id
                  ? "bg-gradient-to-r from-[#0A7341] to-[#00874C] text-white"
                  : "border border-border bg-muted text-muted-foreground hover:bg-muted"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </search>

      <ElementDetailCard
        element={activeElement}
        inVessel={contents.includes(activeElement.symbol)}
        disabled={busy}
        onAddToVessel={onAddElement}
        onBuildProblem={onBuildProblem}
      />

      <div>
        <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          Topilgan elementlar: {filtered.length} / 118
        </p>
        <ul className="max-h-[300px] space-y-1 overflow-y-auto pr-1">
          {filtered.map((el) => {
            const active = el.symbol === activeElement.symbol;
            const added = contents.includes(el.symbol);
            return (
              <li key={el.atomicNumber} className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onSelectSymbol(el.symbol)}
                  className={cn(
                    "flex min-w-0 flex-1 items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left transition-colors",
                    active
                      ? "border-[#4CDDB3]/60 bg-[#4CDDB3]/15 text-foreground"
                      : "border-border bg-card/45 text-foreground hover:bg-muted"
                  )}
                >
                  <span className="w-6 shrink-0 font-mono text-[11px] text-muted-foreground">#{el.atomicNumber}</span>
                  <span className="w-7 shrink-0 font-bold text-foreground">{el.symbol}</span>
                  <span className="min-w-0 flex-1 truncate text-[12.5px]">{el.name.uz}</span>
                  <span className="shrink-0 font-mono text-[11px] text-muted-foreground">{formatMass(el)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onAddElement(el.symbol)}
                  disabled={busy}
                  aria-label={`${el.symbol} (${el.name.uz}) ni idishga qo‘shish`}
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-xl border transition-colors disabled:opacity-40",
                    added
                      ? "border-teal-400/50 bg-teal-400/20 text-teal-800 dark:text-teal-200"
                      : "border-border bg-muted text-primary hover:bg-[#4CDDB3]/20"
                  )}
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/** Full 18-column interactive 118-element Periodic Table for the Virtual Lab modal. */
export function FullPeriodicTableModalBody({
  selectedSymbol,
  onSelectSymbol,
  contents,
  busy,
  onAddElement,
  onBuildProblem,
}: {
  selectedSymbol: string;
  onSelectSymbol: (symbol: string) => void;
  contents: string[];
  busy: boolean;
  onAddElement: (symbol: string) => void;
  onBuildProblem: (symbol: string) => void;
}) {
  const searchId = React.useId();
  const [query, setQuery] = React.useState("");
  const [group, setGroup] = React.useState<FilterGroup>("all");

  const activeElement = ELEMENT_BY_SYMBOL[selectedSymbol] ?? elements[0];
  const q = query.trim().toLowerCase();

  function isHighlighted(el: ChemicalElement): boolean {
    if (!matchesGroup(el, group)) return false;
    if (!q) return true;
    return (
      String(el.atomicNumber) === q ||
      el.symbol.toLowerCase().includes(q) ||
      el.name.uz.toLowerCase().includes(q) ||
      el.name.en.toLowerCase().includes(q)
    );
  }

  return (
    <div className="space-y-4">
      <search aria-label="Davriy jadval bo‘yicha qidirish" className="flex flex-wrap items-end gap-3">
        <div className="min-w-[220px] flex-1">
          <label htmlFor={searchId} className="mb-1 block text-[12px] font-semibold text-muted-foreground">
            118 ta element ichidan tez qidirish
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Element nomi, belgisi yoki tartib raqami (1–118)…"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              className="w-full rounded-xl border border-border bg-card py-2 pl-9 pr-3 text-[13.5px] text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTER_GROUPS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={group === item.id}
              onClick={() => setGroup(item.id)}
              className={cn(
                "rounded-xl px-3 py-2 text-[12px] font-semibold transition-colors",
                group === item.id
                  ? "bg-gradient-to-r from-[#00874C] to-[#00874C] text-white"
                  : "border border-border bg-muted text-muted-foreground hover:bg-muted"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </search>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card/85 p-3">
        <div className="grid min-w-[780px] grid-cols-18 gap-1" style={{ gridTemplateColumns: "repeat(18, minmax(40px, 1fr))" }}>
          {elements.map((el) => {
            const match = isHighlighted(el);
            const selected = el.symbol === activeElement.symbol;
            const inVessel = contents.includes(el.symbol);
            const row = el.grid.row >= 9 ? el.grid.row + 1 : el.grid.row;
            return (
              <button
                key={el.atomicNumber}
                type="button"
                onClick={() => onSelectSymbol(el.symbol)}
                aria-label={`${el.atomicNumber} ${el.symbol} ${el.name.uz}`}
                style={{ gridRow: row, gridColumn: el.grid.column }}
                className={cn(
                  "relative flex h-[48px] flex-col items-center justify-center rounded-lg border p-0.5 text-center transition-all",
                  CATEGORY_TILE_DARK[el.category],
                  !match && "opacity-20",
                  selected && "ring-2 ring-[#4CDDB3] scale-105 z-10",
                  inVessel && "ring-2 ring-emerald-400"
                )}
              >
                <span className="text-[8.5px] leading-none opacity-80">{el.atomicNumber}</span>
                <span className="text-[13px] font-extrabold leading-tight">{el.symbol}</span>
                <span className="max-w-full truncate px-0.5 text-[7.5px] leading-none opacity-85">{el.name.uz}</span>
              </button>
            );
          })}
          <div style={{ gridRow: 8, gridColumn: "1 / span 18" }} className="flex h-3 items-center px-1 text-[10px] text-muted-foreground" aria-hidden="true">
            ↓ 58–71 Lantanoidlar va 90–103 Aktinoidlar (f-blok)
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <ElementDetailCard
          element={activeElement}
          inVessel={contents.includes(activeElement.symbol)}
          disabled={busy}
          onAddToVessel={onAddElement}
          onBuildProblem={onBuildProblem}
        />
        <div className="flex flex-col justify-between rounded-2xl border border-border bg-card/75 p-4">
          <div className="space-y-2">
            <p className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-primary">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Laboratoriyada qanday sinab ko‘rish mumkin?
            </p>
            <ul className="space-y-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
              <li>
                <strong className="text-foreground">Ishqoriy / Ishqoriy-yer metallar (Li, Na, K, Rb, Cs, Ca, Sr, Ba):</strong> H₂O va Fenolftalein bilan aralashtiring — ishqor hosil bo‘lib, eritma pushti rangga kiradi!
              </li>
              <li>
                <strong className="text-foreground">Faol d- va f-metallar (Mg, Al, Ti, Fe, Zn, La, Nd…):</strong> HCl yoki H₂SO₄ qo‘shing — vodorod pufakchalari ajralishini kuzatasiz.
              </li>
              <li>
                <strong className="text-foreground">Qizdirish bilan oksidlanish:</strong> Element + Kislorod (O) yoki Oltingugurt (S) tanlab, <Flame className="inline size-3.5 text-orange-400" aria-hidden="true" /> Qizdirishni yoqing.
              </li>
              <li>
                <strong className="text-foreground">Nodir metallar (Cu, Ag, Au, Pt) va Inert gazlar (He–Og):</strong> Beketov qatori va elektron qavat qonuniyatlarini amalda tekshiring hamda masalalar tuzing!
              </li>
            </ul>
          </div>
          <p className="mt-3 text-[11.5px] text-muted-foreground">
            Yashil hoshiya — hozir stoldagi idish ichida mavjud bo‘lgan elementlarni bildiradi.
          </p>
        </div>
      </div>
    </div>
  );
}
