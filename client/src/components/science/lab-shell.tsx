"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeftIcon, CheckCircle2Icon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, ListIcon, SearchIcon, XIcon } from "lucide-react";
import { SubjectIcon } from "@/components/shared/subject-icon";
import { Link } from "@/i18n/navigation";
import { SubjectSwitcher } from "./subject-switcher";
import { api, useSession } from "@/lib/api/client";
import { asLang, type L, type Question } from "@/lib/science/i18n";
import { cn } from "@/lib/utils";
import { LAB_CARDS, labScenario, SUBJECT_KEY, TOPICS } from "@/lib/science/sims";
import type { Subject } from "@/lib/science/sims/types";
import { EquipmentBench, equipmentName } from "./equipment-bench";
import { EQUIPMENT, SETUPS } from "@/lib/science/equipment";
import { primaryButton } from "./ui";

const TEXT = {
  locked: { uz: "Jihozlar yig‘ilgach, boshqaruv ochiladi.", ru: "Управление откроется после сборки оборудования.", en: "The controls open once the equipment is set up." },
  rebuild: { uz: "Qayta yig‘ish", ru: "Собрать заново", en: "Set up again" },
  bench: { uz: "Erkin stol", ru: "Свободный стол", en: "Free bench" },
  back: { uz: "Laboratoriyalar", ru: "Лаборатории", en: "Labs" },
  controls: { uz: "Boshqaruv va o‘lchovlar", ru: "Управление и измерения", en: "Controls and readings" },
  tasks: { uz: "Topshiriqlar", ru: "Задания", en: "Tasks" },
  right: { uz: "To‘g‘ri!", ru: "Верно!", en: "Correct!" },
  wrong: { uz: "Noto‘g‘ri.", ru: "Неверно.", en: "Not quite." },
  score: { uz: "Natija", ru: "Результат", en: "Score" },
  saved: { uz: "Natija profilingizga saqlandi.", ru: "Результат сохранён в профиле.", en: "Saved to your profile." },
  saving: { uz: "Saqlanmoqda…", ru: "Сохранение…", en: "Saving…" },
  failed: { uz: "Saqlab bo‘lmadi.", ru: "Не удалось сохранить.", en: "Could not save." },
  retrySave: { uz: "Qayta urinish", ru: "Повторить", en: "Try again" },
  login: { uz: "Natijani saqlash uchun kiring", ru: "Войдите, чтобы сохранить результат", en: "Sign in to save your score" },
  list: { uz: "Tajribalar", ru: "Опыты", en: "Experiments" },
  search: { uz: "Tajriba qidirish…", ru: "Поиск опыта…", en: "Search experiments…" },
  nothing: { uz: "Hech narsa topilmadi.", ru: "Ничего не найдено.", en: "Nothing found." },
  prev: { uz: "Oldingi tajriba", ru: "Предыдущий опыт", en: "Previous experiment" },
  next: { uz: "Keyingi tajriba", ru: "Следующий опыт", en: "Next experiment" },
  close: { uz: "Yopish", ru: "Закрыть", en: "Close" },
  grade: { uz: "-sinf", ru: " класс", en: "" },
  finished: { uz: "Bajarilgan", ru: "Выполнено", en: "Completed" },
  again: { uz: "Qayta yechish", ru: "Пройти заново", en: "Start over" },
  model: {
    uz: "O‘quv modeli: rasm miqyossiz, hisobda ideal sharoit olingan.",
    ru: "Учебная модель: рисунок не в масштабе, расчёт для идеальных условий.",
    en: "Teaching model: the drawing is not to scale and ideal conditions are assumed.",
  },
} satisfies Record<string, L>;

export interface Experiment {
  id: string;
  title: L;
  goal: L;
  questions: Question[];
  View: React.ComponentType<{ children: (scene: React.ReactNode, panel: React.ReactNode) => React.ReactNode }>;
}

const COMPLETED_KEY = ["lab-completed"];

/** Each subject keeps one colour across the whole lab screen. */
const LOOK = {
  physics: { name: { uz: "Fizika", ru: "Физика", en: "Physics" }, bar: "from-blue-500 to-indigo-500", solid: "bg-blue-600", soft: "bg-blue-500/15", text: "text-blue-300", glow: "from-blue-600/25" },
  chemistry: { name: { uz: "Kimyo", ru: "Химия", en: "Chemistry" }, bar: "from-violet-500 to-fuchsia-500", solid: "bg-violet-600", soft: "bg-violet-500/15", text: "text-violet-300", glow: "from-violet-600/25" },
  biology: { name: { uz: "Biologiya", ru: "Биология", en: "Biology" }, bar: "from-rose-500 to-orange-400", solid: "bg-rose-600", soft: "bg-rose-500/15", text: "text-rose-300", glow: "from-rose-600/25" },
} as const;

function Tasks({ experiment, subject }: { experiment: Experiment; subject: string }) {
  const lang = asLang(useLocale());
  const { data: user } = useSession();
  const qc = useQueryClient();
  const [picked, setPicked] = React.useState<Record<number, number>>({});
  const [status, setStatus] = React.useState<"idle" | "saving" | "saved" | "failed">("idle");

  const total = experiment.questions.length;
  const done = Object.keys(picked).length === total;
  const correct = experiment.questions.filter((item, i) => picked[i] === item.answer).length;
  const score = Math.round((correct / total) * 100);

  async function save(finalScore: number, finalCorrect: number) {
    setStatus("saving");
    try {
      await api("/lab/results", {
        body: {
          scenario: `${subject}: ${experiment.title.uz}`,
          mode: "exam",
          score: finalScore,
          success: finalScore >= 60,
          stepsDone: total,
          stepsTotal: total,
          mistakes: total - finalCorrect,
        },
      });
      setStatus("saved");
      void qc.invalidateQueries({ queryKey: COMPLETED_KEY });
    } catch {
      setStatus("failed");
    }
  }

  function answer(index: number, option: number) {
    const next = { ...picked, [index]: option };
    setPicked(next);
    if (user && Object.keys(next).length === total) {
      const right = experiment.questions.filter((item, i) => next[i] === item.answer).length;
      void save(Math.round((right / total) * 100), right);
    }
  }

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-extrabold text-white">{TEXT.tasks[lang]}</h2>
      {experiment.questions.map((item, i) => (
        <fieldset key={i} className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
          <legend className="sr-only">{item.text[lang]}</legend>
          <p className="text-[13px] font-semibold text-slate-100">
            {i + 1}. {item.text[lang]}
          </p>
          <div className="mt-2 grid gap-1.5">
            {item.options.map((option, o) => {
              const chosen = picked[i] === o;
              const reveal = picked[i] !== undefined;
              return (
                <button
                  key={o}
                  type="button"
                  disabled={reveal}
                  onClick={() => answer(i, o)}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-[13px]",
                    reveal && o === item.answer
                      ? "border-blue-300 bg-blue-500/20 text-white"
                      : chosen
                        ? "border-red-400 bg-red-500/20 text-white"
                        : "border-white/10 text-slate-300 enabled:hover:bg-white/10"
                  )}
                >
                  {option[lang]}
                  {reveal && o === item.answer ? <CheckIcon className="size-4 shrink-0" aria-hidden="true" /> : null}
                  {chosen && o !== item.answer ? <XIcon className="size-4 shrink-0" aria-hidden="true" /> : null}
                </button>
              );
            })}
          </div>
          {picked[i] !== undefined ? (
            <p className="mt-2 text-[12.5px] leading-relaxed text-slate-300" role="status">
              <b className={picked[i] === item.answer ? "text-blue-300" : "text-red-300"}>
                {picked[i] === item.answer ? TEXT.right[lang] : TEXT.wrong[lang]}
              </b>{" "}
              {item.why[lang]}
            </p>
          ) : null}
        </fieldset>
      ))}
      {done ? (
        <div className="rounded-2xl border border-blue-300/40 bg-blue-500/10 p-3 text-[13px] text-slate-100">
          <p className="text-base font-extrabold">
            {TEXT.score[lang]}: {score}% ({correct}/{total})
          </p>
          {!user ? (
            <Link href="/login" className="mt-1 inline-block font-bold text-blue-300 underline">
              {TEXT.login[lang]}
            </Link>
          ) : (
            <p className="mt-1" role="status">
              {status === "saved" ? TEXT.saved[lang] : status === "saving" ? TEXT.saving[lang] : null}
              {status === "failed" ? (
                <>
                  {TEXT.failed[lang]}{" "}
                  <button type="button" className="font-bold underline" onClick={() => void save(score, correct)}>
                    {TEXT.retrySave[lang]}
                  </button>
                </>
              ) : null}
            </p>
          )}
          <button
            type="button"
            className={cn(primaryButton, "mt-2")}
            onClick={() => {
              setPicked({});
              setStatus("idle");
            }}
          >
            {TEXT.again[lang]}
          </button>
        </div>
      ) : null}
    </section>
  );
}

function ExperimentList({ subject, current, onPick, bench }: { subject: Subject; current: string; onPick: (id: string) => void; bench?: string }) {
  const lang = asLang(useLocale());
  const { data: user } = useSession();
  const [query, setQuery] = React.useState("");
  const { data: done } = useQuery({
    queryKey: COMPLETED_KEY,
    queryFn: async () => new Set((await api<{ completed: string[] }>("/lab/results")).completed),
    enabled: Boolean(user),
  });
  const active = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    // newer browsers return a promise here, which must not become the effect's cleanup
    void active.current?.scrollIntoView({ block: "nearest" });
  }, [current]);

  const needle = query.trim().toLowerCase();
  const cards = LAB_CARDS.filter((c) => c.subject === subject);
  const shown = needle ? cards.filter((c) => c.title[lang].toLowerCase().includes(needle) || c.formula?.toLowerCase().includes(needle)) : cards;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {bench ? <Link href={bench} className="mx-3 mt-3 rounded-xl bg-primary px-3 py-2.5 text-center text-[13px] font-bold text-primary-foreground">{TEXT.bench[lang]}</Link> : null}
      <label className="relative m-3 block">
        <SearchIcon className="absolute left-3 top-3 size-4 text-slate-400" aria-hidden="true" />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={TEXT.search[lang]} aria-label={TEXT.search[lang]} className="h-10 w-full rounded-xl border border-white/15 bg-white/5 pl-9 pr-3 text-[13px] text-white placeholder:text-slate-400" />
      </label>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">
        {shown.length ? null : <p className="p-3 text-[13px] text-slate-400">{TEXT.nothing[lang]}</p>}
        {TOPICS[subject].map((topic) => {
          const items = shown.filter((c) => c.topic === topic.id);
          return items.length ? (
            <section key={topic.id}>
              <h2 className={cn("sticky top-0 z-10 flex justify-between bg-[#0d1220] px-2 py-2 text-[11.5px] font-bold uppercase tracking-wide", LOOK[subject].text)}>
                {topic.title[lang]} <span className="font-mono text-slate-400">{items.length}</span>
              </h2>
              {items.map((c) => (
                <button
                  key={c.id}
                  ref={c.id === current ? active : undefined}
                  type="button"
                  aria-current={c.id === current ? "true" : undefined}
                  onClick={() => onPick(c.id)}
                  className={cn("flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[13px] transition-colors", c.id === current ? cn(LOOK[subject].solid, "font-bold text-white shadow-lg") : "text-slate-200 hover:bg-white/10")}
                >
                  <span className="flex-1">{c.title[lang]}</span>
                  {done?.has(labScenario(c)) ? <CheckCircle2Icon className="size-4 shrink-0 text-blue-300" aria-label={TEXT.finished[lang]} /> : null}
                </button>
              ))}
            </section>
          ) : null;
        })}
      </div>
    </div>
  );
}

export function LabShell({ subject, title, experiments, note, initial }: { subject: Subject; title: L; experiments: Experiment[]; note?: L; initial?: string }) {
  const lang = asLang(useLocale());
  const [id, setId] = React.useState(initial ?? experiments[0].id);
  const [listOpen, setListOpen] = React.useState(false);
  const cards = LAB_CARDS.filter((c) => c.subject === subject);
  const experiment = experiments.find((e) => e.id === id) ?? experiments[0];
  const at = cards.findIndex((c) => c.id === experiment.id);
  const card = cards[at];
  const View = experiment.View;
  const [builtId, setBuiltId] = React.useState<string | null>(null);
  const built = builtId === experiment.id;
  const setup = SETUPS[experiment.id] ?? [];
  const benchHref = `/virtual-lab/${subject}`;

  function pick(next: string) {
    setId(next);
    setListOpen(false);
    // keeps the address shareable without a server round trip
    window.history.replaceState(null, "", `?exp=${next}`);
  }
  React.useEffect(() => {
    if (!listOpen) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setListOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [listOpen]);

  const step = "grid size-9 place-items-center rounded-full border border-white/15 text-slate-200 hover:bg-white/10 disabled:opacity-35";

  return (
    <div className="flex min-h-dvh flex-col bg-[#0d1220] text-slate-100 lg:h-dvh lg:overflow-hidden">
      <header className="flex shrink-0 items-center gap-2 border-b border-white/10 bg-[#0d1220] px-3 py-2.5 sm:gap-4">
        <Link href="/virtual-lab" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-300 hover:text-white">
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          <span className="max-sm:sr-only">{TEXT.back[lang]}</span>
        </Link>
        <SubjectIcon subject={subject} className="size-9 max-sm:hidden" />
        <h1 className="min-w-0 truncate text-[15px] font-black max-md:sr-only">{title[lang]}</h1>
        <SubjectSwitcher current={subject} />
        <div className="ml-auto flex items-center gap-1.5">
          <button type="button" className={step} disabled={at <= 0} aria-label={TEXT.prev[lang]} onClick={() => pick(cards[at - 1].id)}><ChevronLeftIcon className="size-4" aria-hidden="true" /></button>
          <span className="min-w-14 text-center font-mono text-[13px] text-slate-300">{at + 1} / {cards.length}</span>
          <button type="button" className={step} disabled={at >= cards.length - 1} aria-label={TEXT.next[lang]} onClick={() => pick(cards[at + 1].id)}><ChevronRightIcon className="size-4" aria-hidden="true" /></button>
          <button type="button" className="ml-1 inline-flex h-9 items-center gap-2 rounded-full border border-white/25 px-3 text-[13px] font-bold xl:hidden" aria-expanded={listOpen} onClick={() => setListOpen(true)}>
            <ListIcon className="size-4" aria-hidden="true" />
            <span className="max-sm:sr-only">{TEXT.list[lang]}</span>
          </button>
        </div>
      </header>
      <div className="h-1 shrink-0 bg-white/5" aria-hidden="true">
        <div className={cn("h-full rounded-r-full bg-gradient-to-r transition-all", LOOK[subject].bar)} style={{ width: `${((at + 1) / cards.length) * 100}%` }} />
      </div>
      <div className="flex min-h-0 flex-1">
        <nav className="hidden w-[270px] shrink-0 border-r border-white/10 bg-[#0d1220] xl:block" aria-label={TEXT.list[lang]}>
          <ExperimentList subject={subject} current={experiment.id} onPick={pick} bench={benchHref} />
        </nav>
        {listOpen ? (
          <div className="fixed inset-0 z-50 flex xl:hidden" role="dialog" aria-modal="true" aria-label={TEXT.list[lang]}>
            <div className="flex w-[min(86vw,340px)] flex-col bg-[#0d1220] shadow-2xl">
              <button type="button" autoFocus className="ml-auto mr-3 mt-3 grid size-9 place-items-center rounded-full hover:bg-white/10" aria-label={TEXT.close[lang]} onClick={() => setListOpen(false)}><XIcon className="size-5" aria-hidden="true" /></button>
              <div className="min-h-0 flex-1"><ExperimentList subject={subject} current={experiment.id} onPick={pick} bench={benchHref} /></div>
            </div>
            <button type="button" tabIndex={-1} className="flex-1 bg-black/60" aria-label={TEXT.close[lang]} onClick={() => setListOpen(false)} />
          </div>
        ) : null}
        <View key={experiment.id}>
          {(scene, panel) => (
            <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_370px]">
              <main className={cn("relative lg:h-auto", built && "h-[62dvh] min-h-[400px]")}>
                <div className={built ? "absolute inset-0" : "lg:absolute lg:inset-0"}>{built ? scene : <EquipmentBench key={experiment.id} id={experiment.id} onReady={() => setBuiltId(experiment.id)} />}</div>
                <div className={cn("pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b to-transparent", LOOK[subject].glow)} aria-hidden="true" />
              </main>
              <aside className="space-y-4 border-white/10 bg-[#0d1220] p-3.5 lg:min-h-0 lg:overflow-y-auto lg:border-l" aria-label={TEXT.controls[lang]}>
                <div className={cn("overflow-hidden rounded-3xl border border-white/10", LOOK[subject].soft)}>
                  <div className={cn("h-1.5 bg-gradient-to-r", LOOK[subject].bar)} aria-hidden="true" />
                  <div className="p-3.5">
                    {card ? <p className={cn("text-[11.5px] font-bold uppercase tracking-wide", LOOK[subject].text)}>{TOPICS[subject].find((t) => t.id === card.topic)?.title[lang]} · {lang === "en" ? `Grade ${card.grade}` : `${card.grade}${TEXT.grade[lang]}`}</p> : null}
                    <h2 className="mt-1 text-xl font-black leading-tight text-white">{experiment.title[lang]}</h2>
                    <p className="mt-2 text-[13.5px] font-semibold leading-relaxed text-slate-200">{experiment.goal[lang]}</p>
                  </div>
                </div>
                {built ? (
                  <>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {setup.map((key) => <span key={key} title={equipmentName(key, lang)} className="rounded-lg bg-white/10 px-2 py-1 text-lg" role="img" aria-label={equipmentName(key, lang)}>{EQUIPMENT[key][0]}</span>)}
                      <button type="button" className="ml-auto text-[12px] font-bold text-slate-300 underline underline-offset-4 hover:text-white" onClick={() => setBuiltId(null)}>{TEXT.rebuild[lang]}</button>
                    </div>
                    {panel}
                  </>
                ) : <p className="rounded-2xl border border-dashed border-white/20 p-4 text-center text-[13px] text-slate-300">{TEXT.locked[lang]}</p>}
                <p className="text-[11px] text-slate-400">{(note ?? TEXT.model)[lang]}</p>
                <Tasks key={experiment.id} experiment={experiment} subject={SUBJECT_KEY[subject]} />
              </aside>
            </div>
          )}
        </View>
      </div>
    </div>
  );
}
