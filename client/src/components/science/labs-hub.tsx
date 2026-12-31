"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { AtomIcon, CheckIcon, DnaIcon, FlaskConicalIcon, SearchIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { api, useSession } from "@/lib/api/client";
import type { Lang } from "@/lib/science/i18n";
import type { Subject } from "@/lib/science/sims/types";
import { cn } from "@/lib/utils";

/** One experiment, already in the reader's language, so the page does not ship the simulation code. */
export interface HubCard { id: string; subject: Subject; topic: string; grade: number; title: string; note: string; scenario: string; href: string }

const LOOK = {
  physics: { icon: AtomIcon, gradient: "from-sky-500 to-sky-700", card: "border-t-sky-500 hover:bg-sky-500/10", tag: "bg-sky-500/15 text-sky-700 dark:text-sky-300" },
  chemistry: { icon: FlaskConicalIcon, gradient: "from-sky-500 to-sky-700", card: "border-t-sky-500 hover:bg-sky-500/10", tag: "bg-sky-500/15 text-sky-700 dark:text-sky-300" },
  biology: { icon: DnaIcon, gradient: "from-sky-500 to-sky-700", card: "border-t-sky-500 hover:bg-sky-500/10", tag: "bg-sky-500/15 text-sky-700 dark:text-sky-300" },
} as const;
const TEXT = {
  uz: { physics: "Fizika", chemistry: "Kimyo", biology: "Biologiya", all: "Hammasi", search: "Tajriba yoki mavzu qidiring", allGrades: "Barcha sinflar", grade: "sinf", found: "ta tajriba", none: "Bunday tajriba topilmadi.", reset: "Filtrlarni tozalash", done: "Bajarilgan", subject: "Fan" },
  ru: { physics: "Физика", chemistry: "Химия", biology: "Биология", all: "Все", search: "Найти опыт или тему", allGrades: "Все классы", grade: "класс", found: "опытов", none: "Такой опыт не найден.", reset: "Сбросить фильтры", done: "Выполнено", subject: "Предмет" },
  en: { physics: "Physics", chemistry: "Chemistry", biology: "Biology", all: "All", search: "Search experiments or topics", allGrades: "All grades", grade: "grade", found: "experiments", none: "No such experiment found.", reset: "Clear filters", done: "Completed", subject: "Subject" },
} satisfies Record<Lang, Record<string, string>>;

// Uzbek letters are typed with several different apostrophes
const plain = (s: string) => s.toLowerCase().replace(/[‘’ʻʼ`']/g, "");

export function LabsHub({ cards, lang }: { cards: HubCard[]; lang: Lang }) {
  const t = TEXT[lang];
  const { data: user } = useSession();
  const results = useQuery({ queryKey: ["lab-completed"], enabled: Boolean(user), queryFn: async () => new Set((await api<{ completed: string[] }>("/lab/results")).completed) });
  const [subject, setSubject] = React.useState<Subject | null>(null);
  const [grade, setGrade] = React.useState(0);
  const [query, setQuery] = React.useState("");
  const words = plain(React.useDeferredValue(query)).split(/\s+/).filter(Boolean);
  const shown = cards.filter((c) => {
    const text = plain(`${c.title} ${c.topic} ${c.note} ${t[c.subject]}`);
    return (!subject || c.subject === subject) && (!grade || c.grade === grade) && words.every((w) => text.includes(w));
  });
  const byTopic = new Map<string, HubCard[]>();
  for (const c of shown) {
    const key = `${c.subject}|${c.topic}`;
    byTopic.set(key, [...(byTopic.get(key) ?? []), c]);
  }
  const topics = [...byTopic];
  const grades = [...new Set(cards.map((c) => c.grade))].sort((a, b) => a - b);
  const count = (s: Subject) => cards.reduce((n, c) => n + (c.subject === s ? 1 : 0), 0);
  const chip = "inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-ring";

  return (
    <div className="mt-8">
      <div className="rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">{t.search}</span>
            <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} className="h-12 w-full rounded-2xl border border-input bg-background pl-12 pr-4 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </label>
          <select value={grade} onChange={(e) => setGrade(Number(e.target.value))} aria-label={t.grade} className="h-12 rounded-2xl border border-input bg-background px-4 text-sm font-bold text-foreground">
            <option value={0}>{t.allGrades}</option>
            {grades.map((g) => <option key={g} value={g}>{g}-{t.grade}</option>)}
          </select>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label={t.subject}>
          <button type="button" aria-pressed={!subject} onClick={() => setSubject(null)} className={cn(chip, !subject ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary")}>{t.all} <span className="opacity-75">{cards.length}</span></button>
          {(Object.keys(LOOK) as Subject[]).map((s) => {
            const Icon = LOOK[s].icon;
            return (
              <button key={s} type="button" aria-pressed={subject === s} onClick={() => setSubject(s)} className={cn(chip, subject === s ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary")}>
                <Icon className="size-4" aria-hidden="true" />{t[s]} <span className="opacity-75">{count(s)}</span>
              </button>
            );
          })}
          <p className="ml-auto text-sm text-muted-foreground" role="status">{shown.length} {t.found}</p>
        </div>
      </div>

      {topics.length ? topics.map(([key, list]) => {
        const { icon: Icon, gradient } = LOOK[list[0].subject];
        return (
          <section key={key} className="mt-9">
            <h2 className="flex items-center gap-3 text-xl font-black text-foreground">
              <span className={`grid size-9 place-items-center rounded-xl bg-gradient-to-br ${gradient} text-white`}><Icon className="size-5" aria-hidden="true" /></span>
              {list[0].topic}
              <span className="text-sm font-semibold text-muted-foreground">{t[list[0].subject]} · {list.length}</span>
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {list.map((c) => (
                <li key={c.id}>
                  {/* 210 links on one page: load a lab when it is opened, not in advance */}
                  <Link href={c.href} prefetch={false} className={`lift flex h-full flex-col rounded-2xl border border-t-4 border-border bg-card p-4 ${LOOK[c.subject].card}`}>
                    <span className="flex items-start justify-between gap-2">
                      <span className="font-bold leading-snug text-foreground">{c.title}</span>
                      {results.data?.has(c.scenario) ? <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground" title={t.done}><CheckIcon className="size-4" aria-hidden="true" /><span className="sr-only">{t.done}</span></span> : null}
                    </span>
                    <span className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{c.note}</span>
                    <span className="mt-auto pt-3"><span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${LOOK[c.subject].tag}`}>{c.grade}-{t.grade}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      }) : (
        <div className="mt-8 rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
          <p>{t.none}</p>
          <button type="button" className="mt-3 font-bold text-primary" onClick={() => { setQuery(""); setGrade(0); setSubject(null); }}>{t.reset}</button>
        </div>
      )}
    </div>
  );
}
