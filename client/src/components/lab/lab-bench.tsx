import * as React from "react";
import { PlusIcon } from "lucide-react";
import { substances, type Vessel } from "@/lib/lab/chemistry";
import { cn } from "@/lib/utils";
import { LabVessel } from "./lab-vessel";

const SHELF = ["HCl", "H2SO4", "NaOH", "NaCl", "AgNO3", "CuSO4", "BaCl2", "Na2CO3", "NaHCO3", "FeCl3", "KI", "PbNO32", "H2O", "H2O2", "Phph", "CaOH2", "CaCO3", "MnO2", "K", "Na", "Ca", "Mg", "Al", "Zn", "Fe", "Cu", "S"];

const FILTERS = ["Barchasi", "Kislotalar", "Asoslar", "Tuzlar", "Metallar", "Boshqa"] as const;
type Filter = (typeof FILTERS)[number];
const NAMED = ["Kislotalar", "Asoslar", "Tuzlar", "Metallar"];

function matches(id: string, query: string, filter: Filter) {
  const item = substances[id];
  if (!item) return false;
  const inFilter = filter === "Barchasi" || (filter === "Boshqa" ? !NAMED.includes(item.category) : item.category === filter);
  // Subscript digits fold to plain ones, so "h2so4" finds H₂SO₄.
  return inFilter && `${id} ${item.formula} ${item.name}`.normalize("NFKC").toLowerCase().includes(query.trim().toLowerCase());
}

/** Bottle for a solution, watch glass for a solid. */
function ReagentIcon({ id, className }: { id: string; className?: string }) {
  const item = substances[id];
  const color = item?.color ?? "#dbeafe";
  return (
    <svg viewBox="0 0 32 36" className={className} aria-hidden="true">
      {item?.state === "s" ? (
        <>
          <path d="M7 26 11 13l8-3 7 7-1 9Z" fill={color} stroke="#64748b" />
          <path d="M2 26h28l-3 6H5Z" fill="#cbd5e1" stroke="#64748b" />
        </>
      ) : (
        <>
          <path d="M12 7v5l-6 5v15q0 3 3 3h14q3 0 3-3V17l-6-5V7Z" fill="#94a3b8" fillOpacity=".15" stroke="#64748b" />
          <path d="M7 21h18v11q0 2-2 2H9q-2 0-2-2Z" fill={color} />
          <rect x="11" y="2" width="10" height="5" rx="1.500" fill="#64748b" />
        </>
      )}
    </svg>
  );
}

interface LabBenchProps {
  vessel: Vessel | null;
  contents: string[];
  heated: boolean;
  gas: boolean;
  running: boolean;
  zoom: number;
  onPick: (id: string) => void;
  /** Reagent the step-by-step guide wants next. */
  highlight?: string;
  /** Reagents the current experiment asks for, shown as a checklist above the bench. */
  needed?: string[];
}

/** A reagent standing on the table next to the vessel. */
function TableBottle({ id }: { id: string }) {
  return (
    <div className="flex w-20 flex-col items-center gap-1 text-center">
      <ReagentIcon id={id} className="h-16 w-14" />
      <span className="max-w-full truncate rounded-md border border-border bg-card px-2 py-0.5 text-[12px] font-bold text-foreground">{substances[id]?.formula ?? id}</span>
    </div>
  );
}

/** The flat laboratory bench: a strip of reagent cards, the table and the vessel in use. */
export function LabBench({ vessel, contents, heated, gas, running, zoom, onPick, highlight, needed = [] }: LabBenchProps) {
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<Filter>("Barchasi");
  const shown = SHELF.filter((id) => matches(id, query, filter));
  const onTable = contents.filter((id) => substances[id]);

  return (
    <div className="absolute inset-0 flex flex-col gap-2 bg-background pb-44 pt-24 sm:pt-20">
      <div className="flex shrink-0 gap-2 overflow-x-auto px-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Formula yoki nom"
          aria-label="Reaktiv qidirish"
          className="h-9 w-44 shrink-0 rounded-lg border border-border bg-card px-3 text-[13px] text-foreground placeholder:text-muted-foreground"
        />
        {FILTERS.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
            className={cn("h-9 shrink-0 rounded-lg px-3 text-[12px] font-semibold", filter === name ? "bg-primary text-primary-foreground" : "border border-border bg-card text-muted-foreground hover:bg-muted")}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="shrink-0 overflow-x-auto px-3">
        <div className="flex w-max gap-2 py-1">
          {shown.map((id) => (
            <button
              key={id}
              type="button"
              title={substances[id].name}
              aria-label={substances[id].name}
              onClick={() => onPick(id)}
              className={cn("relative flex w-[92px] flex-col items-center gap-0.5 rounded-xl border bg-card px-1.5 py-2 transition-colors hover:border-primary", highlight === id ? "border-amber-400 ring-2 ring-amber-300" : "border-border")}
            >
              <span className="absolute left-1.5 top-1.5 grid size-5 place-items-center rounded-md bg-primary text-primary-foreground">
                <PlusIcon className="size-3.5" aria-hidden="true" />
              </span>
              <ReagentIcon id={id} className="ml-3 h-10 w-9" />
              <span className="max-w-full truncate text-[12px] font-bold text-foreground">{substances[id].formula}</span>
              <span className="line-clamp-2 h-7 text-center text-[10.5px] leading-tight text-muted-foreground">{substances[id].name}</span>
            </button>
          ))}
          {!shown.length ? <p className="py-6 text-[13px] text-muted-foreground">Bunday reaktiv topilmadi.</p> : null}
        </div>
      </div>

      {needed.length ? (
        <div className="flex shrink-0 gap-2 overflow-x-auto px-3">
          {needed.map((id) => {
            const added = contents.includes(id);
            return (
              <span key={id} className={cn("shrink-0 rounded-lg border px-3 py-1 text-[12px] font-bold", added ? "border-primary bg-primary/10 text-foreground" : "border-border bg-card text-foreground")}>
                {substances[id]?.formula ?? id}
                <span className={cn("ml-1.5 text-[10px] uppercase", added ? "text-primary" : "text-muted-foreground")}>{added ? "stolda" : "kerak"}</span>
              </span>
            );
          })}
        </div>
      ) : null}

      <div className="relative mx-3 flex min-h-0 flex-1 items-end justify-center gap-2 overflow-hidden rounded-2xl border border-border bg-card sm:gap-8">
        <div className="absolute inset-x-0 bottom-0 h-1/4 border-t-4 border-slate-300 bg-slate-200/70 dark:border-slate-700 dark:bg-slate-800/60" aria-hidden="true" />
        <div className="relative hidden gap-3 pb-3 sm:flex">
          {onTable.filter((_, i) => i % 2 === 0).map((id) => <TableBottle key={id} id={id} />)}
        </div>
        {vessel ? (
          <div className="relative flex h-full items-end py-2" style={{ transform: `scale(${zoom / 100})` }}>
            <LabVessel vessel={vessel} contents={contents} heated={heated} bubbling={gas || running} shaking={running} className="h-full w-auto" />
          </div>
        ) : (
          <p className="relative self-center px-4 text-center text-[14px] text-muted-foreground">Pastdagi ro‘yxatdan idish tanlang — u stol o‘rtasiga qo‘yiladi.</p>
        )}
        <div className="relative hidden gap-3 pb-3 sm:flex">
          {onTable.filter((_, i) => i % 2 === 1).map((id) => <TableBottle key={id} id={id} />)}
        </div>
      </div>
    </div>
  );
}
