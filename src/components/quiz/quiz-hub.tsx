"use client";

import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  Award,
  Beaker,
  Calculator,
  CheckCircle2,
  Clock,
  FlaskConical,
  GraduationCap,
  Leaf,
  Link2,
  RotateCcw,
  Trophy,
  XCircle,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { quizzes, type Quiz, type QuizTrack } from "@/data/quizzes";
import { api, useSession } from "@/lib/api/client";
import { trackClientEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const icons: Record<string, typeof Atom> = {
  atom: Atom,
  bonding: Link2,
  reactions: FlaskConical,
  acids: Beaker,
  calculations: Calculator,
  organic: Leaf,
  "dtm-mock": GraduationCap,
  "milliy-sertifikat": Award,
  "olympiad-arena": Trophy,
};

const TRACK_LABELS: { id: "all" | QuizTrack; label: string }[] = [
  { id: "all", label: "Barchasi" },
  { id: "school", label: "Maktab (7–11)" },
  { id: "dtm", label: "DTM / BMB" },
  { id: "milliy", label: "Milliy Sertifikat" },
  { id: "olympiad", label: "Olimpiada Arenasi" },
];

function certGrade(score: number): string {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 70) return "B+";
  if (score >= 60) return "B";
  if (score >= 50) return "C+";
  return "C";
}

const BEST_KEY = "kimyolab-quiz-best";
const letters = ["A", "B", "C", "D"];

interface Prepared {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

interface Attempt {
  quiz: Quiz;
  questions: Prepared[];
  index: number;
  picked: (number | null)[];
}

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Shuffles question order and option order, keeping track of the right answer. */
function prepare(quiz: Quiz): Prepared[] {
  return shuffle(quiz.questions).map((q) => {
    const order = shuffle([0, 1, 2, 3]);
    return {
      question: q.question,
      options: order.map((i) => q.options[i]),
      answer: order.indexOf(q.answer),
      explanation: q.explanation,
    };
  });
}

const BEST_EVENT = "kimyolab-quiz-best";

function subscribeBest(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(BEST_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(BEST_EVENT, callback);
  };
}

function bestSnapshot() {
  try {
    return localStorage.getItem(BEST_KEY) ?? "{}";
  } catch {
    return "{}";
  }
}

function readLocalBest(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY) ?? "{}") as Record<string, number>;
  } catch {
    return {};
  }
}

function writeLocalBest(best: Record<string, number>) {
  try {
    localStorage.setItem(BEST_KEY, JSON.stringify(best));
    window.dispatchEvent(new Event(BEST_EVENT));
  } catch {
    // Private mode: best scores just won't persist.
  }
}

export function QuizHub() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const [track, setTrack] = React.useState<"all" | QuizTrack>("all");
  const [attempt, setAttempt] = React.useState<Attempt | null>(null);
  const [secondsLeft, setSecondsLeft] = React.useState<number | null>(null);
  const localBestRaw = React.useSyncExternalStore(subscribeBest, bestSnapshot, () => "{}");
  const localBest = React.useMemo(() => {
    try {
      return JSON.parse(localBestRaw) as Record<string, number>;
    } catch {
      return {};
    }
  }, [localBestRaw]);
  const [saveState, setSaveState] = React.useState<"idle" | "saved" | "guest" | "error">("idle");
  const topRef = React.useRef<HTMLDivElement>(null);

  const remote = useQuery({
    queryKey: ["quiz-results"],
    queryFn: () => api<{ best: Record<string, number> }>("/quiz/results"),
    enabled: Boolean(session),
  });
  const best = { ...localBest, ...(remote.data?.best ?? {}) };

  const visibleQuizzes = React.useMemo(
    () => quizzes.filter((q) => track === "all" || (q.track ?? "school") === track),
    [track]
  );

  React.useEffect(() => {
    if (!attempt || attempt.index >= attempt.questions.length || secondsLeft === null) return;
    if (secondsLeft <= 0) {
      setAttempt((prev) => (prev ? { ...prev, index: prev.questions.length } : null));
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s !== null ? Math.max(0, s - 1) : null));
    }, 1000);
    return () => window.clearInterval(id);
  }, [attempt, secondsLeft]);

  function start(quiz: Quiz) {
    setAttempt({ quiz, questions: prepare(quiz), index: 0, picked: Array(quiz.questions.length).fill(null) });
    setSecondsLeft(quiz.timeMinutes ? quiz.timeMinutes * 60 : null);
    setSaveState("idle");
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function pick(option: number) {
    if (!attempt || attempt.picked[attempt.index] !== null) return;
    const picked = [...attempt.picked];
    picked[attempt.index] = option;
    setAttempt({ ...attempt, picked });
  }

  async function next() {
    if (!attempt) return;
    if (attempt.index < attempt.questions.length - 1) {
      setAttempt({ ...attempt, index: attempt.index + 1 });
      return;
    }
    // Finished: record the score.
    const correct = attempt.questions.filter((q, i) => attempt.picked[i] === q.answer).length;
    const total = attempt.questions.length;
    const score = Math.round((correct / total) * 100);
    const nextBest = { ...readLocalBest(), [attempt.quiz.id]: Math.max(score, readLocalBest()[attempt.quiz.id] ?? 0) };
    writeLocalBest(nextBest);
    setAttempt({ ...attempt, index: total });
    if (!session) {
      trackClientEvent("quiz_submit", { quizId: attempt.quiz.id, correct, total, score, guest: true });
      setSaveState("guest");
      return;
    }
    try {
      await api("/quiz/results", { body: { quizId: attempt.quiz.id, correct, total } });
      setSaveState("saved");
      void queryClient.invalidateQueries({ queryKey: ["quiz-results"] });
    } catch {
      setSaveState("error");
    }
  }

  if (attempt) {
    return (
      <div ref={topRef} className="scroll-mt-28">
        {attempt.index >= attempt.questions.length ? (
          <Results attempt={attempt} saveState={saveState} onRetry={() => start(attempt.quiz)} onBack={() => setAttempt(null)} />
        ) : (
          <QuestionCard attempt={attempt} secondsLeft={secondsLeft} onPick={pick} onNext={() => void next()} onBack={() => setAttempt(null)} />
        )}
      </div>
    );
  }

  return (
    <div ref={topRef} className="scroll-mt-28">
      {/* Track Filter Pills: School / DTM / Milliy Sertifikat / Olympiad */}
      <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
        {TRACK_LABELS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTrack(item.id)}
            className={cn(
              "rounded-xl border px-4 py-2 text-xs font-bold transition-all sm:text-sm",
              track === item.id
                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleQuizzes.map((quiz) => {
          const Icon = icons[quiz.id] ?? Atom;
          const score = best[quiz.id];
          return (
            <article
              key={quiz.id}
              className="group relative flex flex-col overflow-hidden rounded-3xl border border-border/70 bg-card p-6 shadow-[0_14px_36px_-26px_rgba(37,99,235,0.5)] transition-all duration-500 hover:-translate-y-1 hover:border-violet-200 hover:shadow-[0_24px_50px_-26px_rgba(124,58,237,0.55)]"
            >
              <div className={cn("pointer-events-none absolute -right-12 -top-12 size-36 rounded-full bg-gradient-to-br opacity-15 blur-2xl", quiz.accent)} aria-hidden="true" />
              <div className="flex items-start justify-between gap-3">
                <span className={cn("flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg", quiz.accent)}>
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                {score !== undefined ? (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-bold",
                      score >= 80 ? "bg-emerald-500/10 text-emerald-700" : score >= 50 ? "bg-amber-500/10 text-amber-700" : "bg-rose-500/10 text-rose-700"
                    )}
                  >
                    <Trophy className="size-3.5" aria-hidden="true" />
                    {score}% · {certGrade(score)}
                  </span>
                ) : null}
              </div>
              <h3 className="mt-5 text-[18px] font-bold leading-snug text-foreground">{quiz.title}</h3>
              <p className="mt-2 flex-1 text-[14px] leading-relaxed text-muted-foreground">{quiz.description}</p>
              <p className="mt-4 flex items-center gap-2 text-[12.5px] font-medium text-muted-foreground">
                <span>{quiz.questions.length} ta savol · {quiz.level}</span>
                {quiz.timeMinutes ? (
                  <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-semibold">
                    <Clock className="size-3" aria-hidden="true" /> {quiz.timeMinutes} daq
                  </span>
                ) : null}
              </p>
              <div className="mt-5 flex items-center gap-3">
                <button type="button" onClick={() => start(quiz)} className="btn-brand inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-[14px] font-semibold">
                  {score !== undefined ? "Qayta topshirish" : "Boshlash"}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </button>
                <Link href={quiz.related.href} className="text-[13px] font-semibold text-primary hover:underline">
                  {quiz.related.label}
                </Link>
              </div>
            </article>
          );
        })}
      </div>
      <p className="mt-8 text-center text-[13.5px] text-muted-foreground">
        {session ? (
          "Natijalaringiz hisobingizga saqlanadi va shaxsiy kabinetda ko‘rinadi."
        ) : (
          <>
            Natijalarni hisobingizga saqlash uchun{" "}
            <Link href="/login?next=/quizzes" className="font-semibold text-primary hover:underline">
              tizimga kiring
            </Link>
            . Hozircha ular faqat shu brauzerda saqlanadi.
          </>
        )}
      </p>
    </div>
  );
}

function QuestionCard({ attempt, secondsLeft, onPick, onNext, onBack }: { attempt: Attempt; secondsLeft: number | null; onPick: (i: number) => void; onNext: () => void; onBack: () => void }) {
  const q = attempt.questions[attempt.index];
  const picked = attempt.picked[attempt.index];
  const answered = picked !== null;
  const total = attempt.questions.length;
  const correctSoFar = attempt.questions.filter((item, i) => attempt.picked[i] === item.answer).length;
  const formattedTime =
    secondsLeft !== null
      ? `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`
      : null;

  // Keyboard: 1–4 / A–D to answer, Enter to continue.
  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      const i = ["1", "2", "3", "4"].indexOf(key) >= 0 ? ["1", "2", "3", "4"].indexOf(key) : ["a", "b", "c", "d"].indexOf(key);
      if (i >= 0 && !answered) onPick(i);
      if (key === "enter" && answered) onNext();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answered, onPick, onNext]);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Mavzular
        </button>
        <div className="flex items-center gap-3">
          {formattedTime ? (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-xs font-bold",
                secondsLeft !== null && secondsLeft < 60
                  ? "bg-rose-500/15 text-rose-600"
                  : "bg-primary/10 text-primary"
              )}
            >
              <Clock className="size-3.5" aria-hidden="true" />
              {formattedTime}
            </span>
          ) : null}
          <span className="text-[13px] font-semibold text-muted-foreground">
            To‘g‘ri: {correctSoFar} / {attempt.index + (answered ? 1 : 0)}
          </span>
        </div>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={attempt.index + (answered ? 1 : 0)}>
        <div className="h-full rounded-full bg-brand-gradient transition-all duration-500" style={{ width: `${((attempt.index + (answered ? 1 : 0)) / total) * 100}%` }} />
      </div>

      <div className="mt-6 rounded-3xl border border-border/70 bg-card p-6 shadow-card sm:p-8">
        <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-violet-600">
          {attempt.quiz.title} · {attempt.index + 1}/{total}
        </p>
        <h2 className="mt-3 text-xl font-bold leading-snug text-foreground sm:text-2xl">{q.question}</h2>

        <div className="mt-6 grid gap-3">
          {q.options.map((option, i) => {
            const isRight = i === q.answer;
            const isPicked = i === picked;
            return (
              <button
                key={option}
                type="button"
                disabled={answered}
                onClick={() => onPick(i)}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left text-[15px] font-medium transition-all",
                  !answered && "border-border hover:-translate-y-0.5 hover:border-violet-300 hover:bg-violet-50/50",
                  answered && isRight && "border-emerald-400 bg-emerald-50 text-emerald-900",
                  answered && isPicked && !isRight && "border-rose-400 bg-rose-50 text-rose-900",
                  answered && !isRight && !isPicked && "border-border opacity-60"
                )}
              >
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-xl text-[13px] font-bold",
                    answered && isRight ? "bg-emerald-500 text-white" : answered && isPicked ? "bg-rose-500 text-white" : "bg-muted text-muted-foreground"
                  )}
                >
                  {answered && isRight ? <CheckCircle2 className="size-4" aria-hidden="true" /> : answered && isPicked ? <XCircle className="size-4" aria-hidden="true" /> : letters[i]}
                </span>
                {option}
              </button>
            );
          })}
        </div>

        {answered ? (
          <div className={cn("mt-6 rounded-2xl border p-4", picked === q.answer ? "border-emerald-200 bg-emerald-50/60" : "border-amber-200 bg-amber-50/60")} aria-live="polite">
            <p className={cn("text-[14px] font-bold", picked === q.answer ? "text-emerald-800" : "text-amber-800")}>
              {picked === q.answer ? "To‘g‘ri!" : `Noto‘g‘ri. To‘g‘ri javob: ${letters[q.answer]}) ${q.options[q.answer]}`}
            </p>
            <p className="mt-1.5 text-[14px] leading-relaxed text-slate-700">{q.explanation}</p>
          </div>
        ) : (
          <p className="mt-6 text-[12.5px] text-muted-foreground">Maslahat: javobni 1–4 yoki A–D tugmalari bilan ham tanlash mumkin.</p>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onNext}
            disabled={!answered}
            className="btn-brand inline-flex items-center gap-2 rounded-xl px-6 py-3 text-[14.5px] font-semibold disabled:pointer-events-none disabled:opacity-40"
          >
            {attempt.index === total - 1 ? "Natijani ko‘rish" : "Keyingi savol"}
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

function Results({ attempt, saveState, onRetry, onBack }: { attempt: Attempt; saveState: string; onRetry: () => void; onBack: () => void }) {
  const total = attempt.questions.length;
  const correct = attempt.questions.filter((q, i) => attempt.picked[i] === q.answer).length;
  const score = Math.round((correct / total) * 100);
  const wrong = attempt.questions.map((q, i) => ({ q, picked: attempt.picked[i] })).filter(({ q, picked }) => picked !== q.answer);
  const verdict =
    score === 100 ? "A’lo! Barcha javoblar to‘g‘ri." : score >= 80 ? "Juda yaxshi natija!" : score >= 50 ? "Yomon emas — xatolar ustida ishlang." : "Mavzuni yana bir bor takrorlang.";

  return (
    <div className="mx-auto max-w-3xl">
      <div className="night-lab relative overflow-hidden rounded-[28px] px-6 py-10 text-center text-white sm:px-10">
        <div className="pointer-events-none absolute inset-0 bg-grid-dark" aria-hidden="true" />
        <div className="relative">
          <Trophy className="mx-auto size-10 text-amber-300" aria-hidden="true" />
          <p className="mt-3 text-[13px] font-semibold uppercase tracking-[0.16em] text-cyan-200">{attempt.quiz.title}</p>
          <p className="mt-3 text-6xl font-extrabold tracking-tight">{score}%</p>
          <p className="mt-2 text-[15px] text-slate-300">
            {correct} / {total} to‘g‘ri javob · {verdict}
          </p>
          <p className="mt-3 text-[13px] text-slate-400">
            {saveState === "saved"
              ? "Natija hisobingizga saqlandi."
              : saveState === "guest"
                ? "Natija shu brauzerda saqlandi. Hisobga saqlash uchun tizimga kiring."
                : saveState === "error"
                  ? "Natijani serverga saqlab bo‘lmadi — internetni tekshiring."
                  : ""}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={onRetry} className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-[14px] font-semibold text-violet-700 hover:-translate-y-0.5">
              <RotateCcw className="size-4" aria-hidden="true" />
              Qayta urinish
            </button>
            <button type="button" onClick={onBack} className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-[14px] font-semibold text-white hover:bg-white/15">
              Boshqa mavzu
            </button>
          </div>
        </div>
      </div>

      {wrong.length > 0 ? (
        <div className="mt-8">
          <h3 className="text-lg font-bold text-foreground">Xatolar tahlili</h3>
          <ul className="mt-4 space-y-3">
            {wrong.map(({ q, picked }) => (
              <li key={q.question} className="rounded-2xl border border-border/70 bg-card p-5">
                <p className="text-[15px] font-semibold text-foreground">{q.question}</p>
                <p className="mt-2 text-[13.5px] text-rose-700">Sizning javobingiz: {picked === null ? "—" : q.options[picked]}</p>
                <p className="text-[13.5px] font-semibold text-emerald-700">To‘g‘ri javob: {q.options[q.answer]}</p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">{q.explanation}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <p className="mt-6 text-center">
        <Link href={attempt.quiz.related.href} className="text-[14px] font-semibold text-primary hover:underline">
          {attempt.quiz.related.label} →
        </Link>
      </p>
    </div>
  );
}
