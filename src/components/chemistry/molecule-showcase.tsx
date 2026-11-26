"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { MoleculeViewer } from "@/components/chemistry/molecule-viewer";
import { Badge } from "@/components/ui/badge";
import { molecules, moleculeOrder, type MoleculeDefinition, type MoleculeId } from "@/data/molecules";
import { cn } from "@/lib/utils";

interface MoleculeShowcaseProps {
  className?: string;
}

const groups: MoleculeDefinition["group"][] = ["inorganic", "organic"];

export function MoleculeShowcase({ className }: MoleculeShowcaseProps) {
  const t = useTranslations("Molecules");
  const locale = useLocale() as keyof MoleculeDefinition["name"];
  const [active, setActive] = React.useState<MoleculeId>(moleculeOrder[0]);
  const molecule = molecules[active];
  const bondCount = molecule.bonds.reduce((sum, b) => sum + b.order, 0);

  return (
    <div className={cn("grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]", className)}>
      {/* Picker */}
      <nav aria-label={t("pick")} className="space-y-5 lg:max-h-[760px] lg:overflow-y-auto lg:pr-1">
        {groups.map((group) => (
          <div key={group}>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              {t(`groups.${group}`)} · {moleculeOrder.filter((id) => molecules[id].group === group).length}
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
              {moleculeOrder
                .filter((id) => molecules[id].group === group)
                .map((id) => {
                  const m = molecules[id];
                  const selected = id === active;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActive(id)}
                      aria-pressed={selected}
                      className={cn(
                        "rounded-xl border px-3 py-2.5 text-left transition-all",
                        selected
                          ? "border-transparent bg-brand-gradient text-white shadow-[0_10px_24px_-12px_rgba(124,58,237,0.7)]"
                          : "border-border/70 bg-card hover:-translate-y-0.5 hover:border-violet-300"
                      )}
                    >
                      <span className={cn("block font-mono text-[14px] font-bold", selected ? "text-white" : "text-foreground")}>
                        {m.formula}
                      </span>
                      <span className={cn("block truncate text-[11.5px]", selected ? "text-white/85" : "text-muted-foreground")}>
                        {m.name[locale]}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </nav>

      {/* Viewer */}
      <div>
        <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-foreground/[0.03] shadow-card">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(closest-side,rgba(124,58,237,0.14),transparent_72%)]"
            aria-hidden="true"
          />
          <div className="relative aspect-[16/11] w-full p-4 sm:p-6">
            <MoleculeViewer key={active} moleculeId={active} autoRotate fallbackNotice={t("controls.fallback")} />
          </div>
          <div className="absolute left-5 top-4">
            <p className="font-display text-2xl font-bold tracking-tight text-foreground">{molecule.name[locale]}</p>
            <p className="font-mono text-[15px] font-semibold text-muted-foreground">{molecule.formula}</p>
          </div>
          <div className="absolute right-4 top-4">
            <Badge variant="accent">{t("badge")}</Badge>
          </div>
        </div>

        <div className="mt-5 grid gap-3 rounded-2xl border border-border/70 bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
          <InfoRow label={t("info.mass")} value={`${molecule.molarMass} g/mol`} />
          <InfoRow label={t("info.atoms")} value={String(molecule.atoms.length)} />
          <InfoRow label={t("info.bonds")} value={String(bondCount)} />
          <InfoRow label={t("info.geometry")} value={molecule.geometry[locale]} />
        </div>
        <div className="mt-4 rounded-2xl border border-primary/20 bg-primary/5 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-primary">{t("info.structure")}</p>
          <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{molecule.description[locale]}</p>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface-raised px-3.5 py-3 ring-1 ring-border/60">
      <p className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 text-[14px] font-bold text-foreground">{value}</p>
    </div>
  );
}
