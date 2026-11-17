"use client";

import * as React from "react";
import { AtomIcon, CalculatorIcon, SparklesIcon, CheckIcon, CopyIcon } from "lucide-react";
import { calculateMolarMass, type MolarMassResult } from "@/lib/lab/calculator";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const EXAMPLES = [
  "H2SO4",
  "CuSO4*5H2O",
  "Ca3(PO4)2",
  "KMnO4",
  "C6H12O6",
  "Fe2(SO4)3",
  "NaHCO3",
  "C2H5OH",
];

export function MolarMassTool() {
  const [formula, setFormula] = React.useState("CuSO4*5H2O");
  const [result, setResult] = React.useState<MolarMassResult | null>(() => calculateMolarMass("CuSO4*5H2O"));
  const [copied, setCopied] = React.useState(false);

  const handleCompute = (val: string) => {
    setFormula(val);
    const res = calculateMolarMass(val);
    setResult(res);
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(`${result.formula}: ${result.totalMass} g/mol`);
    setCopied(true);
    toast.success("Natija nusxalandi!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Search & preset bar */}
      <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-card sm:p-6 space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground flex items-center gap-2">
            <CalculatorIcon className="size-4 text-primary" />
            Kimyoviy formulani kiriting:
          </label>
          <div className="flex gap-2">
            <Input
              value={formula}
              onChange={(e) => handleCompute(e.target.value)}
              placeholder="Masalan: H2SO4, CuSO4*5H2O, Ca3(PO4)2..."
              className="text-base font-mono tracking-wide h-12 rounded-xl"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-12 w-12 rounded-xl shrink-0"
              onClick={handleCopy}
              disabled={!result}
              title="Nusxalash"
            >
              {copied ? <CheckIcon className="size-5 text-emerald-500" /> : <CopyIcon className="size-5" />}
            </Button>
          </div>
        </div>

        {/* Quick presets */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-xs text-muted-foreground mr-1 flex items-center gap-1">
            <SparklesIcon className="size-3 text-amber-500" /> Tezkor namunalar:
          </span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => handleCompute(ex)}
              className={cn(
                "px-2.5 py-1 text-xs font-mono rounded-lg transition-all border",
                formula === ex
                  ? "bg-primary text-primary-foreground border-primary shadow-sm"
                  : "bg-muted/60 hover:bg-muted text-foreground border-border/60"
              )}
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {/* Result Display */}
      {result ? (
        <div className="space-y-6">
          {/* Big stat card */}
          <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-cyan/10 p-6 sm:p-8 shadow-card">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Molar massa (Mr)
                </span>
                <h3 className="font-mono text-3xl sm:text-5xl font-black text-foreground mt-1">
                  {result.totalMass}{" "}
                  <span className="text-lg sm:text-2xl font-sans font-medium text-muted-foreground">
                    g / mol
                  </span>
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1 font-mono">
                  Formula: <span className="font-bold text-foreground">{result.formula}</span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Badge variant="accentGradient" className="text-sm px-3 py-1 font-sans">
                  {result.elements.length} ta element
                </Badge>
              </div>
            </div>

            {/* Mass percentage visual bar */}
            <div className="mt-6 space-y-2">
              <div className="text-xs font-medium text-muted-foreground flex justify-between">
                <span>Elementlar massa ulushi (w%)</span>
                <span>Jami 100%</span>
              </div>
              <div className="h-4 w-full rounded-full overflow-hidden flex bg-muted/60 border border-border/40 p-0.5">
                {result.elements.map((el) => (
                  <div
                    key={el.symbol}
                    style={{
                      width: `${el.percentage}%`,
                      backgroundColor: el.color,
                    }}
                    title={`${el.symbol}: ${el.percentage.toFixed(1)}%`}
                    className="h-full transition-all duration-500 first:rounded-l-full last:rounded-r-full"
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Elemental Breakdown Grid */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {result.elements.map((el) => (
              <div
                key={el.symbol}
                className="group relative overflow-hidden rounded-xl border border-border/70 bg-card p-4 transition-all hover:border-primary/50 hover:shadow-card"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="size-10 rounded-xl flex items-center justify-center font-bold text-white text-base shadow-sm"
                      style={{ backgroundColor: el.color }}
                    >
                      {el.symbol}
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground text-sm flex items-center gap-1.5">
                        {el.nameUz}
                        <span className="text-xs text-muted-foreground font-mono">
                          ({el.count} ta atom)
                        </span>
                      </h4>
                      <p className="text-xs text-muted-foreground font-mono">
                        Ar = {el.atomicMass}
                      </p>
                    </div>
                  </div>

                  <span className="font-mono font-bold text-sm text-foreground">
                    {el.percentage.toFixed(1)}%
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs border-t border-border/40 pt-2 text-muted-foreground">
                  <span>Hissasi:</span>
                  <span className="font-mono font-medium text-foreground">
                    {el.totalMass.toFixed(3)} g/mol
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
          <AtomIcon className="size-8 mx-auto mb-2 text-muted-foreground/60" />
          <p>Formulani to‘g‘ri kiriting (katta va kichik harflarni to‘g‘ri yozing, masalan: <b>CuSO4</b>, <b>H2O</b>, <b>Ca(OH)2</b>)</p>
        </div>
      )}
    </div>
  );
}
