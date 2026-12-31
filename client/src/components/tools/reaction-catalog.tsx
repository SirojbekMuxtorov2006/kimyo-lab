"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import { ChevronDownIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { reactions, substances } from "@/lib/lab/chemistry";
import { library, pretty, type Tag } from "@/lib/lab/library";
import { asLang } from "@/lib/science/i18n";
import { cn } from "@/lib/utils";

const TEXT = {
  uz: { search: "Formula yoki belgi bo‘yicha qidiring: CO₂, HCl, cho‘kma", from: "Boshlang‘ich modda", any: "Istalgan", count: "ta reaksiya", all: "Barchasi", gas: "Gaz ajralishi", precipitate: "Cho‘kmalar", neutral: "Neytrallanish", dissolve: "Erish", color: "Rang", heat: "Qizdirish", lab: "Reaktivlari bor", open: "Laboratoriyada bajarish", observe: "Kuzatuv", more: "Yana ko‘rsatish", none: "Hech narsa topilmadi.", note: "" },
  ru: { search: "Поиск по формуле или признаку: CO₂, HCl", from: "Исходное вещество", any: "Любое", count: "реакций", all: "Все", gas: "Выделение газа", precipitate: "Осадки", neutral: "Нейтрализация", dissolve: "Растворение", color: "Цвет", heat: "С нагревом", lab: "Есть реактивы", open: "Провести в лаборатории", observe: "Наблюдение", more: "Показать ещё", none: "Ничего не найдено.", note: "Названия и наблюдения пока на узбекском." },
  en: { search: "Search by formula or sign: CO₂, HCl", from: "Starting substance", any: "Any", count: "reactions", all: "All", gas: "Gas", precipitate: "Precipitates", neutral: "Neutralisation", dissolve: "Dissolving", color: "Colour", heat: "Heating", lab: "In the lab", open: "Run in the lab", observe: "Observation", more: "Show more", none: "Nothing found.", note: "Titles and observations are in Uzbek for now." },
};
const TABS: Tag[] = ["gas", "precipitate", "neutral", "dissolve", "color", "heat"];

const pairKey = (ids: string[]) => ids.map((id) => pretty(substances[id]?.formula ?? id)).sort().join("+");
const inLab = new Set(reactions.map((r) => pairKey(r.reactants)));
const starts = [...new Set(library.flatMap((r) => r.reactants))]
  .map((f) => ({ f, n: library.filter((r) => r.reactants.includes(f)).length }))
  .sort((a, b) => b.n - a.n);

export function ReactionCatalog() {
  const x = TEXT[asLang(useLocale())];
  const [query, setQuery] = React.useState("");
  const [from, setFrom] = React.useState("");
  const [tab, setTab] = React.useState<Tag | "lab" | "all">("all");
  const [open, setOpen] = React.useState<string | null>(null);
  const [limit, setLimit] = React.useState(40);

  const has = (r: (typeof library)[number], t: typeof tab) => t === "all" || (t === "lab" ? inLab.has(pairKey(r.reactants)) : r.tags.includes(t));
  const needle = query.normalize("NFKC").trim().toLowerCase();
  const base = library.filter(
    (r) => (!from || r.reactants.includes(from)) && (!needle || `${r.equation} ${r.title} ${r.observation}`.normalize("NFKC").toLowerCase().includes(needle))
  );
  const list = base.filter((r) => has(r, tab));

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_260px]">
        <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(40); }} placeholder={x.search} aria-label={x.search} className="w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-foreground" />
        <select value={from} onChange={(e) => { setFrom(e.target.value); setLimit(40); }} aria-label={x.from} className="w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-foreground">
          <option value="">{x.from}: {x.any}</option>
          {starts.map((s) => (
            <option key={s.f} value={s.f}>{pretty(s.f)} — {s.n}</option>
          ))}
        </select>
      </div>
      <div className="flex flex-wrap gap-2">
        {(["all", ...TABS, "lab"] as const).map((t) => (
          <button key={t} type="button" aria-pressed={tab === t} onClick={() => { setTab(t); setLimit(40); }} className={cn("rounded-full border px-3 py-1.5 text-sm font-bold", tab === t ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:border-primary")}>
            {x[t]} <span className="opacity-70">{base.filter((r) => has(r, t)).length}</span>
          </button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground" aria-live="polite">{list.length} {x.count}. {x.note}</p>
      {list.length === 0 ? <p className="rounded-xl border border-border p-6 text-center text-muted-foreground">{x.none}</p> : null}
      <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {list.slice(0, limit).map((r) => (
          <li key={r.id}>
            <button type="button" aria-expanded={open === r.id} onClick={() => setOpen(open === r.id ? null : r.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted">
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-foreground">{r.title}</span>
                <span className="mt-0.5 block break-words font-mono text-sm text-muted-foreground">{r.equation}</span>
              </span>
              <ChevronDownIcon className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open === r.id && "rotate-180")} aria-hidden="true" />
            </button>
            {open === r.id ? (
              <div className="space-y-2 px-4 pb-4 text-sm">
                <p className="text-foreground"><b>{x.observe}:</b> {r.observation}</p>
                {inLab.has(pairKey(r.reactants)) ? <Link href="/virtual-lab?exp=free" className="inline-block font-bold text-primary hover:underline">{x.open} →</Link> : null}
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      {list.length > limit ? (
        <button type="button" onClick={() => setLimit(limit + 40)} className="w-full rounded-xl border border-border bg-card py-2.5 text-sm font-bold text-foreground hover:border-primary">{x.more} ({list.length - limit})</button>
      ) : null}
    </div>
  );
}
