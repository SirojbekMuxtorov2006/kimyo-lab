"use client";

import * as React from "react";
import { ArrowRightIcon, CheckCircle2Icon, CopyIcon, CheckIcon, ScaleIcon, SparklesIcon, AlertCircleIcon } from "lucide-react";
import { balanceEquation, type BalancedEquationResult } from "@/lib/lab/calculator";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const EQUATION_PRESETS = [
  "Al + H2SO4 -> Al2(SO4)3 + H2",
  "Fe + Cl2 -> FeCl3",
  "KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O",
  "CH4 + O2 -> CO2 + H2O",
  "NaOH + H3PO4 -> Na3PO4 + H2O",
  "CaCO3 + HCl -> CaCl2 + CO2 + H2O",
  "Cu + HNO3 -> Cu(NO3)2 + NO2 + H2O",
  "C2H6 + O2 -> CO2 + H2O",
];

export function EquationBalancerTool() {
  const [equation, setEquation] = React.useState("Al + H2SO4 -> Al2(SO4)3 + H2");
  const [result, setResult] = React.useState<BalancedEquationResult | { error: string } | null>(() =>
    balanceEquation("Al + H2SO4 -> Al2(SO4)3 + H2")
  );
  const [copied, setCopied] = React.useState(false);

  const handleBalance = (input: string) => {
    setEquation(input);
    const res = balanceEquation(input);
    setResult(res);
  };

  const handleCopy = () => {
    if (!result || "error" in result) return;
    navigator.clipboard.writeText(result.balancedEquation);
    setCopied(true);
    toast.success("Tenglama nusxalandi!");
    setTimeout(() => setCopied(false), 2000);
  };

  const isSuccess = result && !("error" in result);

  return (
    <div className="space-y-6">
      {/* Input box */}
      <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-card sm:p-6 space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground flex items-center gap-2">
            <ScaleIcon className="size-4 text-primary" />
            Tenglamani kiriting (reagentlar va mahsulotlarni ajratish uchun <code className="text-primary font-mono font-bold">-&gt;</code> belgisidan foydalaning):
          </label>
          <div className="flex gap-2">
            <Input
              value={equation}
              onChange={(e) => handleBalance(e.target.value)}
              placeholder="Masalan: Al + H2SO4 -> Al2(SO4)3 + H2"
              className="text-base font-mono tracking-wide h-12 rounded-xl"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-12 w-12 rounded-xl shrink-0"
              onClick={handleCopy}
              disabled={!isSuccess}
              title="Nusxalash"
            >
              {copied ? <CheckIcon className="size-5 text-emerald-500" /> : <CopyIcon className="size-5" />}
            </Button>
          </div>
        </div>

        {/* Presets */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-xs text-muted-foreground mr-1 flex items-center gap-1">
            <SparklesIcon className="size-3 text-amber-500" /> Namunalar:
          </span>
          {EQUATION_PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handleBalance(p)}
              className={cn(
                "px-2.5 py-1 text-xs font-mono rounded-lg transition-all border",
                equation === p
                  ? "bg-primary text-primary-foreground border-primary shadow-sm"
                  : "bg-muted/60 hover:bg-muted text-foreground border-border/60"
              )}
            >
              {p.split("->")[0].trim()}...
            </button>
          ))}
        </div>
      </div>

      {/* Result Display */}
      {isSuccess ? (
        <div className="space-y-5">
          {/* Main balanced banner */}
          <div className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-card to-cyan/10 p-6 sm:p-8 shadow-card">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <CheckCircle2Icon className="size-4" />
              Muvozanatlangan Tenglama
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-xl sm:text-3xl font-extrabold text-foreground">
              {result.reactants.map((r, i) => (
                <React.Fragment key={`r-${i}`}>
                  {i > 0 && <span className="text-muted-foreground font-normal">+</span>}
                  <span className="inline-flex items-center gap-1 bg-primary/10 text-primary border border-primary/20 px-2.5 py-1 rounded-xl">
                    {r.coefficient > 1 && <span className="text-amber-500 font-black">{r.coefficient}</span>}
                    <span>{r.formula}</span>
                  </span>
                </React.Fragment>
              ))}

              <ArrowRightIcon className="size-6 text-emerald-500 shrink-0 mx-1" />

              {result.products.map((p, i) => (
                <React.Fragment key={`p-${i}`}>
                  {i > 0 && <span className="text-muted-foreground font-normal">+</span>}
                  <span className="inline-flex items-center gap-1 bg-cyan/10 text-cyan-600 dark:text-cyan-400 border border-cyan/20 px-2.5 py-1 rounded-xl">
                    {p.coefficient > 1 && <span className="text-amber-500 font-black">{p.coefficient}</span>}
                    <span>{p.formula}</span>
                  </span>
                </React.Fragment>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <Badge variant="outline" className="font-sans">
                Turi: <b className="ml-1 text-foreground">{result.type}</b>
              </Badge>
              <Badge variant="outline" className="font-sans">
                Reagentlar: <b className="ml-1 text-foreground">{result.reactants.length} ta</b>
              </Badge>
              <Badge variant="outline" className="font-sans">
                Mahsulotlar: <b className="ml-1 text-foreground">{result.products.length} ta</b>
              </Badge>
            </div>
          </div>

          {/* Stechiometric Coefficients explanation */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border/70 bg-card p-4 space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-primary">
                Reagentlar (Chap tomon)
              </h4>
              <ul className="space-y-1.5 text-sm font-mono">
                {result.reactants.map((r, i) => (
                  <li key={i} className="flex justify-between items-center bg-muted/40 px-3 py-1.5 rounded-lg">
                    <span>{r.formula}</span>
                    <span className="font-bold text-primary">Koeffitsiyent: {r.coefficient}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-border/70 bg-card p-4 space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                Mahsulotlar (O‘ng tomon)
              </h4>
              <ul className="space-y-1.5 text-sm font-mono">
                {result.products.map((p, i) => (
                  <li key={i} className="flex justify-between items-center bg-muted/40 px-3 py-1.5 rounded-lg">
                    <span>{p.formula}</span>
                    <span className="font-bold text-cyan-600 dark:text-cyan-400">Koeffitsiyent: {p.coefficient}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : result && "error" in result ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive flex items-start gap-3">
          <AlertCircleIcon className="size-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Muvozanatlab bo‘lmadi</p>
            <p className="text-xs mt-1 text-destructive/90">{result.error}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
