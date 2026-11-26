"use client";

import * as React from "react";
import {
  BookOpenIcon,
  CheckCircle2Icon,
  DropletsIcon,
  FilterIcon,
  FlameIcon,
  FlaskConicalIcon,
  SearchIcon,
  SparklesIcon,
  WindIcon,
} from "lucide-react";
import {
  REACTION_CATEGORIES,
  REACTIONS_ENCYCLOPEDIA,
  type EncyclopediaReaction,
  type ReactionCategory,
} from "@/data/reactions-encyclopedia";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const categoryColors: Record<ReactionCategory, string> = {
  Birikish: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25",
  Ajralish: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25",
  "O‘rin olish": "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
  Almashinish: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/25",
  "Oksidlanish-qaytarilish": "bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/25",
  Neytrallanish: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/25",
  Yonish: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25",
  Organik: "bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/25",
};

export function ReactionEncyclopediaTool() {
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<ReactionCategory | "Barchasi">("Barchasi");
  const [domain, setDomain] = React.useState<"Barchasi" | "Anorganik" | "Organik">("Barchasi");
  const [onlyGas, setOnlyGas] = React.useState(false);
  const [onlyPrecip, setOnlyPrecip] = React.useState(false);
  const [selected, setSelected] = React.useState<EncyclopediaReaction | null>(null);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return REACTIONS_ENCYCLOPEDIA.filter((r) => {
      if (category !== "Barchasi" && r.category !== category) return false;
      if (domain !== "Barchasi" && r.domain !== domain) return false;
      if (onlyGas && !r.gas) return false;
      if (onlyPrecip && !r.precipitate) return false;
      if (!q) return true;
      return (
        r.equation.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.observation.toLowerCase().includes(q) ||
        r.reactants.some((x) => x.toLowerCase().includes(q)) ||
        r.products.some((x) => x.toLowerCase().includes(q))
      );
    });
  }, [query, category, domain, onlyGas, onlyPrecip]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl border border-border/70 bg-gradient-to-br from-card via-card to-primary/5 p-6 shadow-card">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
              <BookOpenIcon className="size-3.5" />
              Kimyoviy Reaksiyalar Ensiklopediyasi
            </div>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground">
              Tekshirilgan reaksiyalar, mexanizmlar va kuzatuvlar bazasi
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Maktab, DTM/BMB, Milliy sertifikat va olimpiada darajasidagi eng muhim anorganik va organik reaksiyalarni qidiring, sharoit va mexanizmlarini o‘rganing.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(["Barchasi", "Anorganik", "Organik"] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDomain(d)}
                className={cn(
                  "rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all",
                  domain === d
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                )}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Search & Filters */}
        <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Formula, modda yoki reaksiya nomini qidiring (masalan: KMnO4, AgCl, benzol, HNO3)..."
              className="h-11 rounded-xl pl-10"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyGas((v) => !v)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all",
                onlyGas
                  ? "border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              )}
            >
              <WindIcon className="size-3.5" /> Gaz ajralishi (↑)
            </button>
            <button
              type="button"
              onClick={() => setOnlyPrecip((v) => !v)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all",
                onlyPrecip
                  ? "border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              )}
            >
              <DropletsIcon className="size-3.5" /> Cho‘kma (↓)
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <FilterIcon className="mr-1 size-3.5 text-muted-foreground" />
          <button
            type="button"
            onClick={() => setCategory("Barchasi")}
            className={cn(
              "rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors",
              category === "Barchasi"
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            Barchasi ({REACTIONS_ENCYCLOPEDIA.length})
          </button>
          {REACTION_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all",
                category === cat
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-transparent bg-muted/70 text-muted-foreground hover:border-border hover:text-foreground"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
        <span>Topildi: {filtered.length} ta tekshirilgan reaksiya</span>
        <span>Batafsil mexanizm uchun kartochkani bosing</span>
      </div>

      {/* Reaction Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center">
          <FlaskConicalIcon className="mx-auto size-10 text-muted-foreground/50" />
          <p className="mt-3 text-sm font-semibold text-foreground">Mos reaksiya topilmadi</p>
          <p className="mt-1 text-xs text-muted-foreground">Qidiruv so‘zini o‘zgartiring yoki filtrlarni tozalang.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
              className="group flex flex-col justify-between rounded-2xl border border-border/70 bg-card p-5 text-left shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={cn("rounded-lg border px-2.5 py-0.5 text-[11px] font-bold", categoryColors[item.category])}>
                    {item.category}
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    {item.difficulty}
                  </Badge>
                </div>

                <div className="mt-3 rounded-xl bg-muted/60 px-3.5 py-2.5 font-mono text-[13.5px] font-bold text-foreground group-hover:bg-primary/5">
                  {item.equation}
                </div>

                <h3 className="mt-3 text-[15px] font-bold text-foreground group-hover:text-primary">
                  {item.name}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {item.observation}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-border/60 pt-3">
                {item.gas && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-cyan-500/10 px-2 py-0.5 text-[11px] font-semibold text-cyan-700 dark:text-cyan-300">
                    ↑ {item.gas.split(" ")[0]}
                  </span>
                )}
                {item.precipitate && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                    ↓ {item.precipitate.split(" ")[0]}
                  </span>
                )}
                {item.colorChange && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-violet-500/10 px-2 py-0.5 text-[11px] font-semibold text-violet-700 dark:text-violet-300">
                    <SparklesIcon className="size-3" /> Rang
                  </span>
                )}
                <span className="ml-auto text-[11px] font-semibold text-primary">Batafsil →</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Detail Dialog */}
      <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)}>
        {selected && (
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn("rounded-lg border px-2.5 py-0.5 text-xs font-bold", categoryColors[selected.category])}>
                  {selected.category}
                </span>
                <Badge variant="outline">{selected.domain}</Badge>
                <Badge variant="secondary">{selected.difficulty}</Badge>
              </div>
              <DialogTitle className="mt-2 text-xl font-extrabold">{selected.name}</DialogTitle>
              <DialogDescription className="sr-only">Reaksiya tafsilotlari</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="rounded-2xl border border-primary/25 bg-primary/5 p-4 text-center font-mono text-base font-extrabold text-foreground sm:text-lg">
                {selected.equation}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border/70 bg-muted/40 p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Reaktivlar</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {selected.reactants.map((r) => (
                      <Badge key={r} variant="outline" className="font-mono">{r}</Badge>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl border border-border/70 bg-muted/40 p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Mahsulotlar</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {selected.products.map((p) => (
                      <Badge key={p} variant="secondary" className="font-mono">{p}</Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="rounded-xl border border-border/70 p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    <FlameIcon className="size-3.5" /> Reaksiya sharoitlari
                  </p>
                  <p className="mt-1 text-foreground">{selected.conditions}</p>
                </div>

                <div className="rounded-xl border border-border/70 p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                    <FlaskConicalIcon className="size-3.5" /> Reaksiya mexanizmi
                  </p>
                  <p className="mt-1 leading-relaxed text-foreground">{selected.mechanism}</p>
                </div>

                <div className="rounded-xl border border-border/70 p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2Icon className="size-3.5" /> Kuzatiladigan belgilar
                  </p>
                  <p className="mt-1 leading-relaxed text-foreground">{selected.observation}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selected.gas && <Badge variant="outline">Gaz: {selected.gas}</Badge>}
                    {selected.precipitate && <Badge variant="outline">Cho‘kma: {selected.precipitate}</Badge>}
                    {selected.colorChange && <Badge variant="outline">Rang: {selected.colorChange}</Badge>}
                  </div>
                </div>

                <div className="rounded-xl bg-muted/50 p-3.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Ilmiy izoh</p>
                  <p className="mt-1 leading-relaxed text-muted-foreground">{selected.explanation}</p>
                </div>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
