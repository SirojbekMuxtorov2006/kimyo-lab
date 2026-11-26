"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Atom, Radiation, SearchIcon, X } from "lucide-react";
import { elements, categoryStyles, formatMass, type ChemicalElement, type ElementCategory } from "@/data/elements";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

const categoryKeys: ElementCategory[] = [
  "alkali",
  "alkaline",
  "transition",
  "postTransition",
  "metalloid",
  "nonmetal",
  "halogen",
  "noble",
  "lanthanide",
  "actinide",
];

type Locale = keyof ChemicalElement["name"];

export function PeriodicPreview() {
  const t = useTranslations("Periodic");
  const locale = useLocale() as Locale;
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<ElementCategory | "all">("all");
  const [selected, setSelected] = React.useState<ChemicalElement | null>(null);
  const [compareList, setCompareList] = React.useState<ChemicalElement[]>([]);

  function toggleCompare(el: ChemicalElement) {
    setCompareList((prev) => {
      if (prev.some((x) => x.atomicNumber === el.atomicNumber)) {
        return prev.filter((x) => x.atomicNumber !== el.atomicNumber);
      }
      if (prev.length >= 2) return [prev[1], el];
      return [...prev, el];
    });
  }

  const categories = Object.fromEntries(categoryKeys.map((key) => [key, t(`categories.${key}`)])) as Record<
    ElementCategory,
    string
  >;

  const q = query.trim().toLowerCase();
  // Typing an exact symbol ("Fe", "Na") shows just that element.
  const exactSymbol = elements.some((element) => element.symbol.toLowerCase() === q);
  const visible = new Set(
    elements
      .filter((element) => {
        const matchesQuery =
          q.length === 0 ||
          element.symbol.toLowerCase() === q ||
          (!exactSymbol &&
            (element.symbol.toLowerCase().startsWith(q) ||
              Object.values(element.name).some((name) => name.toLowerCase().includes(q)))) ||
          String(element.atomicNumber) === q;
        return matchesQuery && (category === "all" || element.category === category);
      })
      .map((element) => element.atomicNumber)
  );
  const filtering = q.length > 0 || category !== "all";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <SearchIcon className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
            className="pl-10"
          />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[13px] font-medium text-muted-foreground" aria-live="polite">
            {t("count", { count: visible.size })}
          </span>
          <Select value={category} onValueChange={(value) => setCategory(value as ElementCategory | "all")}>
            <SelectTrigger className="sm:w-60" aria-label={t("allCategories")}>
              <SelectValue>{category === "all" ? t("allCategories") : categories[category]}</SelectValue>
            </SelectTrigger>
            <SelectContent align="end" className="max-h-80">
              <SelectItem value="all">{t("allCategories")}</SelectItem>
              {categoryKeys.map((key) => (
                <SelectItem key={key} value={key}>
                  {categories[key]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* 18 columns × 7 periods, a spacer row, then the lanthanide and actinide rows */}
      <div className="relative overflow-x-auto rounded-2xl border border-border/70 bg-card p-3 sm:p-5">
        <div
          className="grid min-w-[980px] gap-1"
          style={{
            gridTemplateColumns: "repeat(18, minmax(0, 1fr))",
            gridTemplateRows: "repeat(7, auto) 14px repeat(2, auto)",
          }}
        >
          {elements.map((element) => {
            const isVisible = visible.has(element.atomicNumber);
            const styles = categoryStyles[element.category];
            return (
              <button
                key={element.atomicNumber}
                type="button"
                tabIndex={isVisible ? 0 : -1}
                aria-label={`${element.atomicNumber} ${element.symbol} — ${element.name[locale]}`}
                onClick={() => setSelected(element)}
                className={cn(
                  "group relative flex aspect-square flex-col items-center justify-center rounded-lg border p-0.5 text-center transition-all duration-200",
                  styles.tile,
                  isVisible
                    ? "opacity-100 hover:z-10 hover:-translate-y-0.5 hover:scale-110 hover:shadow-card"
                    : filtering
                      ? "pointer-events-none opacity-15"
                      : "opacity-100"
                )}
                style={{ gridColumn: element.grid.column, gridRow: element.grid.row }}
              >
                <span className="absolute left-1 top-0.5 font-mono text-[8px] font-semibold leading-none text-muted-foreground/80">
                  {element.atomicNumber}
                </span>
                {element.radioactive ? (
                  <Radiation className="absolute right-0.5 top-0.5 size-2.5 text-amber-500/80" aria-hidden="true" />
                ) : null}
                <span className="font-display text-[15px] font-extrabold leading-none text-foreground">{element.symbol}</span>
                <span className="mt-0.5 hidden max-w-full truncate px-0.5 text-[7.5px] leading-tight text-muted-foreground/90 sm:block">
                  {element.name[locale]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {categoryKeys.map((key) => {
          const active = category === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setCategory(active ? "all" : key)}
              aria-pressed={active}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors",
                active ? "border-foreground/30 bg-foreground text-background" : "border-border/70 bg-card text-muted-foreground hover:text-foreground"
              )}
            >
              <span className={cn("size-2 rounded-full", categoryStyles[key].dot)} aria-hidden="true" />
              {categories[key]}
            </button>
          );
        })}
        {filtering ? (
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setQuery("");
            }}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-primary hover:underline"
          >
            <X className="size-3" aria-hidden="true" />
            {t("clearFilter")}
          </button>
        ) : null}
      </div>
      <p className="text-[12px] text-muted-foreground">{t("legendHint")}</p>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex size-14 flex-col items-center justify-center rounded-2xl border font-display text-xl font-extrabold text-foreground",
                      categoryStyles[selected.category].tile
                    )}
                  >
                    <span className="text-[9px] font-semibold text-muted-foreground">{selected.atomicNumber}</span>
                    {selected.symbol}
                  </span>
                  <span className="flex flex-col leading-tight">
                    <span>{selected.name[locale]}</span>
                    <span className="mt-1 font-mono text-[12.5px] font-medium text-muted-foreground">
                      {selected.electronConfiguration}
                    </span>
                  </span>
                </DialogTitle>
                <DialogDescription className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className={cn("rounded-full border px-2 py-0.5 text-[11px] font-semibold", categoryStyles[selected.category].badge)}>
                    {categories[selected.category]}
                  </span>
                  {selected.radioactive ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                      <Radiation className="size-3" aria-hidden="true" />
                      {t("detail.radioactive")}
                    </span>
                  ) : null}
                </DialogDescription>
              </DialogHeader>

              <div className="flex items-center justify-center gap-3 py-1">
                <BohrAtom shells={selected.shells} symbol={selected.symbol} label={t("detail.shells")} />
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => toggleCompare(selected)}
                  className={cn(
                    "rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-all",
                    compareList.some((x) => x.atomicNumber === selected.atomicNumber)
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-muted/50 text-foreground hover:border-primary/40"
                  )}
                >
                  {compareList.some((x) => x.atomicNumber === selected.atomicNumber)
                    ? "Solishtirishdan olib tashlash"
                    : "Solishtirishga qo‘shish (maks. 2 ta)"}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                <Detail label={t("detail.atomicNumber")} value={selected.atomicNumber} />
                <Detail label={t("detail.mass")} value={formatMass(selected)} />
                <Detail label={t("detail.electrons")} value={selected.atomicNumber} />
                <Detail label={t("detail.group")} value={selected.group ?? t("detail.fBlock")} />
                <Detail label={t("detail.period")} value={selected.period} />
                <Detail label={t("detail.block")} value={`${selected.block}-`} />
                <Detail label={t("detail.state")} value={t(`states.${selected.state}`)} />
                <Detail label={t("detail.shells")} value={selected.shells.join(" · ")} className="col-span-2" />
              </div>

              <p className="rounded-xl bg-muted px-4 py-3 text-[13.5px] leading-relaxed text-muted-foreground">
                {t("detail.summary", {
                  name: selected.name[locale],
                  category: categories[selected.category],
                  number: selected.atomicNumber,
                  mass: formatMass(selected),
                })}
              </p>
              <p className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
                <Atom className="mt-px size-3 shrink-0" aria-hidden="true" />
                {t("dataNote")}
              </p>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Element Comparison Drawer / Card */}
      {compareList.length > 0 && (
        <div className="rounded-2xl border border-primary/30 bg-card p-5 shadow-card">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary">Elementlarni solishtirish</p>
              <p className="text-xs text-muted-foreground">
                {compareList.length === 1
                  ? "Yana 1 ta element tanlang va xossalarini yonma-yon taqqoslang."
                  : "Tanlangan 2 ta elementning asosiy fizik-kimyoviy ko‘rsatkichlari:"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCompareList([])}
              className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" /> Tozalash
            </button>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {compareList.map((el) => {
              const neutrons = Math.max(0, Math.round(el.atomicMass) - el.atomicNumber);
              return (
                <div key={el.atomicNumber} className="rounded-xl border border-border/70 bg-muted/30 p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 font-mono text-lg font-black text-primary">
                        {el.symbol}
                      </span>
                      <div>
                        <p className="font-bold text-foreground">{el.name[locale]}</p>
                        <p className="text-xs text-muted-foreground">Z = {el.atomicNumber} · {categories[el.category]}</p>
                      </div>
                    </div>
                    <span className="font-mono text-sm font-bold text-foreground">{formatMass(el)}</span>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-lg bg-background p-2">
                      <p className="text-[10px] text-muted-foreground">Proton / e⁻</p>
                      <p className="font-mono font-bold">{el.atomicNumber}</p>
                    </div>
                    <div className="rounded-lg bg-background p-2">
                      <p className="text-[10px] text-muted-foreground">Neytron</p>
                      <p className="font-mono font-bold">{neutrons}</p>
                    </div>
                    <div className="rounded-lg bg-background p-2">
                      <p className="text-[10px] text-muted-foreground">Davr / Blok</p>
                      <p className="font-mono font-bold">{el.period} / {el.block}</p>
                    </div>
                  </div>
                  <p className="mt-2 font-mono text-[11px] text-muted-foreground">
                    Qavatlar: {el.shells.join(" · ")} · Holati: {t(`states.${el.state}`)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function Detail({ label, value, className }: { label: string; value: string | number; className?: string }) {
  return (
    <div className={cn("rounded-xl border border-border/70 bg-surface-raised px-3 py-2.5", className)}>
      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-mono text-[13.5px] font-bold text-foreground">{value}</p>
    </div>
  );
}

/** Bohr-style diagram drawn from the element's real shell occupancy. */
function BohrAtom({ shells, symbol, label }: { shells: number[]; symbol: string; label: string }) {
  const size = 190;
  const center = size / 2;
  const nucleus = 15;
  const step = (center - nucleus - 8) / Math.max(shells.length, 1);

  return (
    <figure className="flex flex-col items-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        {shells.map((count, shellIdx) => {
          const r = nucleus + 6 + (shellIdx + 1) * step;
          return (
            <g key={shellIdx}>
              <circle cx={center} cy={center} r={r} fill="none" stroke="currentColor" strokeWidth="1" className="text-border" strokeDasharray="2 3" />
              {Array.from({ length: count }).map((_, i) => {
                const angle = (2 * Math.PI * i) / count - Math.PI / 2 + shellIdx * 0.35;
                return (
                  <circle
                    key={i}
                    cx={center + r * Math.cos(angle)}
                    cy={center + r * Math.sin(angle)}
                    r={count > 18 ? 1.6 : 2.4}
                    fill="#06b6d4"
                  />
                );
              })}
            </g>
          );
        })}
        <circle cx={center} cy={center} r={nucleus} fill="url(#bohr-nucleus)" />
        <defs>
          <radialGradient id="bohr-nucleus" cx="35%" cy="35%">
            <stop offset="0" stopColor="#a78bfa" />
            <stop offset="1" stopColor="#4f46e5" />
          </radialGradient>
        </defs>
        <text x={center} y={center + 4} textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold" fontFamily="system-ui">
          {symbol}
        </text>
      </svg>
      <figcaption className="font-mono text-[10.5px] text-muted-foreground">
        {label}: {shells.join(" · ")}
      </figcaption>
    </figure>
  );
}
