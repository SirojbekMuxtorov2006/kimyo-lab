"use client";

import { ListIcon, SearchIcon, XIcon } from "lucide-react";
import { useLocale } from "next-intl";
import * as React from "react";
import { SubjectIcon } from "@/components/shared/subject-icon";
import { Link } from "@/i18n/navigation";
import { asLang } from "@/lib/science/i18n";
import { LAB_CARDS, TOPICS } from "@/lib/science/sims";
import type { Subject } from "@/lib/science/sims/types";

const TEXT = {
  uz: { button: "70 ta tajriba", search: "Tajriba qidirish…", close: "Yopish", none: "Hech narsa topilmadi." },
  ru: { button: "70 опытов", search: "Поиск опыта…", close: "Закрыть", none: "Ничего не найдено." },
  en: { button: "70 experiments", search: "Search experiments…", close: "Close", none: "Nothing found." },
};

/** All the subject's experiments, opened from inside its bench. */
export function ExperimentMenu({ subject, className }: { subject: Subject; className?: string }) {
  const lang = asLang(useLocale());
  const t = TEXT[lang];
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const needle = query.trim().toLowerCase();
  const cards = LAB_CARDS.filter((c) => c.subject === subject && (!needle || c.title[lang].toLowerCase().includes(needle)));

  React.useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <>
      <button type="button" aria-expanded={open} onClick={() => setOpen(true)} className={className ?? "inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-3.5 py-2 text-[13px] font-bold text-primary-foreground"}>
        <ListIcon className="size-4" aria-hidden="true" />
        <span className="max-sm:sr-only">{t.button}</span>
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={t.button}>
          <button type="button" tabIndex={-1} className="flex-1 bg-black/60" aria-label={t.close} onClick={() => setOpen(false)} />
          <div className="flex w-[min(92vw,720px)] flex-col bg-[#0d1220] text-slate-100 shadow-2xl">
            <div className="flex items-center gap-3 border-b border-white/10 p-3">
              <SubjectIcon subject={subject} className="size-10" />
              <label className="relative min-w-0 flex-1">
                <SearchIcon className="absolute left-3 top-3 size-4 text-slate-400" aria-hidden="true" />
                <input type="search" autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} aria-label={t.search} className="h-10 w-full rounded-xl border border-white/15 bg-white/5 pl-9 pr-3 text-[13px] text-white placeholder:text-slate-400" />
              </label>
              <button type="button" aria-label={t.close} onClick={() => setOpen(false)} className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-white/10"><XIcon className="size-5" aria-hidden="true" /></button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-3">
              {cards.length ? null : <p className="text-[13px] text-slate-400">{t.none}</p>}
              {TOPICS[subject].map((topic) => {
                const items = cards.filter((c) => c.topic === topic.id);
                return items.length ? (
                  <section key={topic.id} className="mb-4">
                    <h2 className="mb-2 text-[11.5px] font-bold uppercase tracking-wide text-slate-400">{topic.title[lang]} · {items.length}</h2>
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {items.map((c) => (
                        <li key={c.id}>
                          <Link href={`/virtual-lab/${subject}?exp=${c.id}`} prefetch={false} onClick={() => setOpen(false)} className="block h-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-[13px] font-semibold hover:bg-white/15">
                            {c.title[lang]}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null;
              })}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
