"use client";

import { CheckIcon, PlayIcon } from "lucide-react";
import { useLocale } from "next-intl";
import * as React from "react";
import { EQUIPMENT, SETUPS, shelf, type EquipmentKey } from "@/lib/science/equipment";
import { asLang } from "@/lib/science/i18n";
import { cn } from "@/lib/utils";

const TEXT = {
  uz: { title: "Avval jihozlarni yig‘ing", lead: "Javondan kerakli jihozni bosing va stolga qo‘ying.", table: "Ish stoli", shelf: "Jihozlar javoni", wrong: "bu tajribaga kerak emas.", remove: "Stoldan olish", start: "Tajribani boshlash", auto: "Avtomatik yig‘ish" },
  ru: { title: "Сначала соберите оборудование", lead: "Нажмите нужный прибор на полке, чтобы поставить его на стол.", table: "Рабочий стол", shelf: "Полка с оборудованием", wrong: "для этого опыта не нужен.", remove: "Убрать со стола", start: "Начать опыт", auto: "Собрать автоматически" },
  en: { title: "Set up the equipment first", lead: "Pick what you need from the shelf to put it on the bench.", table: "Workbench", shelf: "Equipment shelf", wrong: "is not needed here.", remove: "Take off the bench", start: "Start the experiment", auto: "Set up for me" },
};

export const equipmentName = (key: EquipmentKey, lang: "uz" | "ru" | "en") => EQUIPMENT[key][lang === "uz" ? 1 : lang === "ru" ? 2 : 3];

export function EquipmentBench({ id, onReady }: { id: string; onReady: () => void }) {
  const lang = asLang(useLocale());
  const t = TEXT[lang];
  const need = SETUPS[id] ?? [];
  const [placed, setPlaced] = React.useState<EquipmentKey[]>([]);
  const [wrong, setWrong] = React.useState<EquipmentKey | null>(null);
  const complete = need.every((key) => placed.includes(key));

  function take(key: EquipmentKey) {
    if (!need.includes(key)) return setWrong(key);
    setWrong(null);
    setPlaced((old) => [...old, key]);
  }

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto p-4 sm:p-6">
      <div className="text-center">
        <h2 className="text-lg font-black text-white">{t.title}</h2>
        <p className="mt-1 text-[13px] text-slate-300">{t.lead}</p>
      </div>
      <section aria-label={t.table} className="rounded-3xl border border-white/10 bg-white/5 p-4">
        <div className="flex flex-wrap items-end justify-center gap-3">
          {need.map((_, n) => {
            const key = placed[n];
            return key ? (
              <button key={key} type="button" title={t.remove} onClick={() => setPlaced((old) => old.filter((k) => k !== key))} className="flex w-24 flex-col items-center gap-1 rounded-2xl bg-white/10 px-2 py-3 hover:bg-white/15">
                <span className="text-4xl" aria-hidden="true">{EQUIPMENT[key][0]}</span>
                <span className="text-center text-[11.5px] font-semibold text-white">{equipmentName(key, lang)}</span>
              </button>
            ) : (
              <span key={n} className="grid h-[92px] w-24 place-items-center rounded-2xl border-2 border-dashed border-white/20 text-2xl text-white/30" aria-hidden="true">+</span>
            );
          })}
        </div>
        <div className="mt-2 h-3 rounded-full bg-gradient-to-r from-amber-800 to-amber-700" aria-hidden="true" />
        <p className="mt-2 text-center font-mono text-[12px] text-slate-400">{placed.length} / {need.length}</p>
      </section>
      <p className="min-h-5 text-center text-[13px] font-semibold text-amber-300" role="status">{wrong ? `${equipmentName(wrong, lang)} ${t.wrong}` : ""}</p>
      {complete ? (
        <button type="button" autoFocus onClick={onReady} className="mx-auto inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-black text-primary-foreground shadow-lg">
          <PlayIcon className="size-4" aria-hidden="true" />{t.start}
        </button>
      ) : null}
      <section aria-label={t.shelf}>
        <h3 className="mb-2 text-center text-[11.5px] font-bold uppercase tracking-wide text-slate-400">{t.shelf}</h3>
        <ul className="flex flex-wrap justify-center gap-2">
          {shelf(id).map((key) => {
            const used = placed.includes(key);
            return (
              <li key={key}>
                <button type="button" disabled={used} onClick={() => take(key)} className={cn("flex w-24 flex-col items-center gap-1 rounded-2xl border px-2 py-2.5 transition-transform enabled:hover:-translate-y-0.5", wrong === key ? "border-amber-300 bg-amber-400/15" : "border-white/10 bg-white/5 enabled:hover:bg-white/10", used && "opacity-35")}>
                  <span className="text-3xl" aria-hidden="true">{used ? <CheckIcon className="size-8" /> : EQUIPMENT[key][0]}</span>
                  <span className="text-center text-[11px] font-semibold text-slate-200">{equipmentName(key, lang)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
      <button type="button" onClick={onReady} className="mx-auto text-[12px] font-semibold text-slate-400 underline underline-offset-4 hover:text-white">{t.auto}</button>
    </div>
  );
}
