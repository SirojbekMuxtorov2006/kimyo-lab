"use client";

import * as React from "react";
import { ANIONS, CATIONS, SOLUBILITY_MATRIX, type SolubilityEntry } from "@/lib/lab/calculator";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { SearchIcon, InfoIcon, XIcon, SparklesIcon, FlaskConicalIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const LEGEND = [
  { key: "E", label: "Eriydi (Soluble)", bg: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30" },
  { key: "K", label: "Kam eriydi (Slightly soluble)", bg: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30" },
  { key: "Ch", label: "Cho‘kma (Insoluble)", bg: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30" },
  { key: "G", label: "Gaz / Suvda parchalanadi", bg: "bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30" },
  { key: "-", label: "Mavjud emas / Beqaror", bg: "bg-muted text-muted-foreground border-border/50" },
];

export function SolubilityTableTool() {
  const [search, setSearch] = React.useState("");
  const [selected, setSelected] = React.useState<{
    cation: (typeof CATIONS)[number];
    anion: (typeof ANIONS)[number];
    entry: SolubilityEntry;
  } | null>(null);

  const filteredCations = CATIONS.filter(
    (c) =>
      c.label.toLowerCase().includes(search.toLowerCase()) ||
      c.name.toLowerCase().includes(search.toLowerCase())
  );

  const filteredAnions = ANIONS.filter(
    (a) =>
      a.label.toLowerCase().includes(search.toLowerCase()) ||
      a.name.toLowerCase().includes(search.toLowerCase())
  );

  const getEntryBadge = (entry?: SolubilityEntry) => {
    if (!entry) return null;
    switch (entry.state) {
      case "E":
        return <span className="font-bold text-emerald-600 dark:text-emerald-400">E</span>;
      case "K":
        return <span className="font-bold text-amber-600 dark:text-amber-400">K</span>;
      case "Ch":
        return <span className="font-bold text-rose-600 dark:text-rose-400">Ch</span>;
      case "G":
        return <span className="font-bold text-purple-600 dark:text-purple-400">G</span>;
      default:
        return <span className="text-muted-foreground/60">—</span>;
    }
  };

  const getCellBg = (entry?: SolubilityEntry) => {
    if (!entry) return "bg-background";
    switch (entry.state) {
      case "E":
        return "bg-emerald-500/10 hover:bg-emerald-500/25";
      case "K":
        return "bg-amber-500/10 hover:bg-amber-500/25";
      case "Ch":
        return "bg-rose-500/15 hover:bg-rose-500/30";
      case "G":
        return "bg-purple-500/10 hover:bg-purple-500/25";
      default:
        return "bg-muted/30 hover:bg-muted/50";
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Legend Header */}
      <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-card sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
              <FlaskConicalIcon className="size-5 text-primary" />
              Tuzlar, Kislotalar va Asoslarning Suvda Eruvchanlik Jadvali
            </h3>
            <p className="text-xs text-muted-foreground">
              Kation yoki anionni tanlang va moddaning xususiyatini ko‘ring.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <SearchIcon className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ion nomi yoki formulasi..."
              className="pl-9 h-10 rounded-xl text-xs"
            />
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/50 text-xs">
          {LEGEND.map((item) => (
            <div
              key={item.key}
              className={cn("px-2.5 py-1 rounded-lg border font-medium flex items-center gap-1.5", item.bg)}
            >
              <span className="font-bold">{item.key}</span>
              <span className="text-[11px] opacity-90">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Table Container */}
      <div className="rounded-2xl border border-border/70 bg-card overflow-hidden shadow-card">
        <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
          <table className="w-full text-xs text-center border-collapse">
            <thead className="sticky top-0 z-20 bg-card/95 backdrop-blur-md border-b border-border shadow-sm">
              <tr>
                <th className="sticky left-0 z-30 bg-card p-3 font-semibold text-muted-foreground border-r border-border text-left">
                  Kation \ Anion
                </th>
                {filteredAnions.map((anion) => (
                  <th
                    key={anion.id}
                    className="p-2 font-mono font-bold text-foreground border-r border-border/40 whitespace-nowrap min-w-[3.5rem]"
                    title={anion.name}
                  >
                    <div>{anion.label}</div>
                    <div className="text-[10px] font-sans font-normal text-muted-foreground">
                      {anion.name}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredCations.map((cation) => (
                <tr key={cation.id} className="border-b border-border/40">
                  <td className="sticky left-0 z-10 bg-card p-2.5 font-mono font-bold text-foreground border-r border-border text-left whitespace-nowrap shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                    <span className="text-primary">{cation.label}</span>{" "}
                    <span className="text-[11px] font-sans font-normal text-muted-foreground">
                      ({cation.name})
                    </span>
                  </td>
                  {filteredAnions.map((anion) => {
                    const row = SOLUBILITY_MATRIX[cation.id];
                    const entry = row ? row[anion.id] : undefined;
                    return (
                      <td
                        key={anion.id}
                        onClick={() => entry && setSelected({ cation, anion, entry })}
                        className={cn(
                          "p-2 border-r border-border/30 transition-colors cursor-pointer select-none font-mono text-sm",
                          getCellBg(entry)
                        )}
                        title={`${cation.name} + ${anion.name}`}
                      >
                        {getEntryBadge(entry)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Modal / Detail Card */}
      {selected && (
        <div className="rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card to-cyan/10 p-5 shadow-card relative">
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="absolute right-4 top-4 text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-muted"
          >
            <XIcon className="size-5" />
          </button>

          <div className="flex items-start gap-3">
            <div className="size-12 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center font-mono font-bold text-primary text-lg">
              {selected.cation.label}
              {selected.anion.label}
            </div>
            <div>
              <h4 className="font-display font-bold text-base text-foreground flex items-center gap-2">
                {selected.cation.name} {selected.anion.name.toLowerCase()}i
                <Badge variant={selected.entry.state === "Ch" ? "destructive" : "default"} className="text-xs">
                  {selected.entry.state === "E" && "Eriydi"}
                  {selected.entry.state === "K" && "Kam eriydi"}
                  {selected.entry.state === "Ch" && "Cho‘kma"}
                  {selected.entry.state === "G" && "Gaz / Gidroliz"}
                  {selected.entry.state === "-" && "Mavjud emas"}
                </Badge>
              </h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Kation: <span className="font-mono font-medium text-foreground">{selected.cation.label}</span> · Anion:{" "}
                <span className="font-mono font-medium text-foreground">{selected.anion.label}</span>
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-border/50 text-xs sm:text-sm text-foreground flex items-center gap-2">
            <InfoIcon className="size-4 text-primary shrink-0" />
            <span>
              {selected.entry.note || "Standart sharoitda suvli eritmada barqaror ion birikmasi."}
            </span>
            {selected.entry.color && (
              <span
                className="size-4 rounded-full border border-border inline-block shrink-0 shadow-sm ml-1"
                style={{ backgroundColor: selected.entry.color }}
                title="Cho'kma rangi"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
