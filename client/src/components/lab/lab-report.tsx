"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const SIGNS = ["gaz", "cho‘kma", "rang", "issiqlik", "bug‘", "metall", "reaksiya yo‘q"];

const FIELDS = [
  { id: "observed", label: "Nima kuzatildi", rows: 3 },
  { id: "why", label: "Nega shunday bo‘ldi", rows: 3 },
  { id: "equation", label: "Reaksiya tenglamasi", rows: 1 },
  { id: "conclusion", label: "Xulosa", rows: 3 },
] as const;

type Report = { signs: string[] } & Partial<Record<(typeof FIELDS)[number]["id"], string>>;

function load(key: string): Report {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null") as Report | null;
    return saved && Array.isArray(saved.signs) ? saved : { signs: [] };
  } catch {
    return { signs: [] };
  }
}

/** The student's own notes on one experiment; kept in this browser. Mount with key={scenarioId}. */
export function LabReport({ scenarioId }: { scenarioId: string }) {
  const key = `kimyolab-lab-report-${scenarioId}`;
  const [report, setReport] = React.useState<Report>(() => load(key));

  const update = (next: Report) => {
    setReport(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Private mode: the report simply won't persist.
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-muted p-4">
      <p className="text-[11.5px] font-bold uppercase tracking-wider text-muted-foreground">Reaksiya belgilari</p>
      <div className="flex flex-wrap gap-1.5">
        {SIGNS.map((sign) => {
          const active = report.signs.includes(sign);
          return (
            <button
              key={sign}
              type="button"
              aria-pressed={active}
              onClick={() => update({ ...report, signs: active ? report.signs.filter((s) => s !== sign) : [...report.signs, sign] })}
              className={cn("rounded-full border px-2.5 py-1 text-[12px] font-semibold", active ? "border-[#b0d97a] bg-[#b0d97a]/20 text-foreground" : "border-border text-muted-foreground hover:bg-muted")}
            >
              {sign}
            </button>
          );
        })}
      </div>
      <p className="pt-1 text-[15px] font-bold">Laboratoriya hisoboti</p>
      {FIELDS.map((field) => (
        <label key={field.id} className="block">
          <span className="text-[12.5px] text-muted-foreground">{field.label}</span>
          <textarea
            rows={field.rows}
            maxLength={1000}
            value={report[field.id] ?? ""}
            onChange={(e) => update({ ...report, [field.id]: e.target.value })}
            className="mt-1 w-full resize-y rounded-xl border border-border bg-card p-2.5 text-[13px] text-foreground"
          />
        </label>
      ))}
      <p className="text-[11.5px] text-muted-foreground">Hisobot shu brauzerda saqlanadi.</p>
    </div>
  );
}
