"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import { CheckCircle2Icon, CircleIcon, MinusIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { labHref } from "@/lib/lab/catalog";
import { parseFormula } from "@/lib/lab/calculator";
import { pretty } from "@/lib/lab/library";
import { equationOf, makeQuestion, TASKS, type Question, type TrainerMode } from "@/lib/lab/tasks";
import { asLang } from "@/lib/science/i18n";
import { cn } from "@/lib/utils";

const JOURNAL_KEY = "kimyolab-lab-journal";
const SCORE_KEY = "kimyolab-trainer-score";

const TEXT = {
  uz: { trainer: "Trenajyor", balance: "Tenglashtirish", predict: "Natijani topish", reagent: "Reaktivni topish", mass: "Massani hisoblash", balanceHint: "Atomlar soni ikki tomonda tenglashguncha koeffitsiyent qo‘ying.", predictHint: "Probirkada nima kuzatiladi?", reagentHint: "Chapda qaysi modda yetishmayapti?", massHint: (g: number, from: string, to: string) => `${g} g ${from} to‘liq reaksiyaga kirishsa, necha gramm ${to} hosil bo‘ladi?`, atom: "Atom", left: "Chap", right: "O‘ng", check: "Tekshirish", show: "Javobni ko‘rsatish", next: "Keyingisi", right_: "To‘g‘ri!", wrong: "Noto‘g‘ri.", answer: "Javob", solved: "Yechildi", streak: "Ketma-ket", practical: "Amaliy topshiriqlar", done: "bajarildi", points: "ball", levels: ["", "oson", "o‘rtacha", "qiyin"], hint: "Maslahat", run: "Laboratoriyada bajarish", note: "" },
  ru: { trainer: "Тренажёр", balance: "Уравнять", predict: "Предсказать", reagent: "Найти реактив", mass: "Расчёт массы", balanceHint: "Расставьте коэффициенты, пока атомы не сойдутся.", predictHint: "Что вы увидите в пробирке?", reagentHint: "Какого вещества не хватает слева?", massHint: (g: number, from: string, to: string) => `Сколько граммов ${to} получится, если ${g} г ${from} прореагирует полностью?`, atom: "Атом", left: "Слева", right: "Справа", check: "Проверить", show: "Показать ответ", next: "Дальше", right_: "Верно!", wrong: "Неверно.", answer: "Ответ", solved: "Решено", streak: "Подряд", practical: "Практические задания", done: "выполнено", points: "баллов", levels: ["", "лёгкий", "средний", "сложный"], hint: "Подсказка", run: "Выполнить в лаборатории", note: "Задания и наблюдения пока на узбекском." },
  en: { trainer: "Trainer", balance: "Balance", predict: "Predict", reagent: "Find the reagent", mass: "Calculate mass", balanceHint: "Set coefficients until the atoms match.", predictHint: "What will you see in the tube?", reagentHint: "Which substance is missing on the left?", massHint: (g: number, from: string, to: string) => `How many grams of ${to} form if ${g} g of ${from} reacts completely?`, atom: "Atom", left: "Left", right: "Right", check: "Check", show: "Show answer", next: "Next", right_: "Correct!", wrong: "Not quite.", answer: "Answer", solved: "Solved", streak: "Streak", practical: "Practical tasks", done: "done", points: "points", levels: ["", "easy", "medium", "hard"], hint: "Hint", run: "Do it in the lab", note: "Tasks and observations are in Uzbek for now." },
};

const MODES: TrainerMode[] = ["balance", "predict", "reagent", "mass"];
type Words = (typeof TEXT)["uz"];

const read = <T,>(key: string, fallback: T): T => {
  try {
    return (JSON.parse(localStorage.getItem(key) ?? "null") as T) ?? fallback;
  } catch {
    return fallback;
  }
};

function Trainer({ x, question, mode, onResult, onNext }: { x: Words; question: Question; mode: TrainerMode; onResult: (ok: boolean) => void; onNext: () => void }) {
  const { reaction } = question;
  const [coefficients, setCoefficients] = React.useState(() => reaction.coefficients.map(() => 1));
  const [value, setValue] = React.useState("");
  const [result, setResult] = React.useState<"right" | "wrong" | "shown" | null>(null);
  const species = [...reaction.reactants, ...reaction.products];
  const split = reaction.reactants.length;

  const totals = (from: number, to: number) => {
    const sum: Record<string, number> = {};
    for (let i = from; i < to; i++) for (const [el, n] of Object.entries(parseFormula(species[i]))) sum[el] = (sum[el] ?? 0) + n * coefficients[i];
    return sum;
  };
  const left = totals(0, split);
  const right = totals(split, species.length);

  const finish = (ok: boolean) => {
    setResult(ok ? "right" : "wrong");
    onResult(ok);
  };
  const change = (i: number, step: number) => {
    if (result) return;
    const next = coefficients.map((c, k) => (k === i ? Math.min(20, Math.max(1, c + step)) : c));
    setCoefficients(next);
    if (next.every((c, k) => c === reaction.coefficients[k])) finish(true);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
      {mode === "balance" ? (
        <>
          <p className="text-sm text-muted-foreground">{x.balanceHint}</p>
          <div className="flex flex-wrap items-end gap-2">
            {species.map((formula, i) => (
              <React.Fragment key={`${formula}-${i}`}>
                {i > 0 ? <span className="pb-1 text-lg font-bold text-muted-foreground">{i === split ? "→" : "+"}</span> : null}
                <span className="flex flex-col items-center gap-1">
                  <span className="inline-flex items-center rounded-lg border border-border">
                    <button type="button" aria-label={`${formula} −`} onClick={() => change(i, -1)} className="p-2"><MinusIcon className="size-3.5" aria-hidden="true" /></button>
                    <span className="w-6 text-center font-bold text-foreground">{coefficients[i]}</span>
                    <button type="button" aria-label={`${formula} +`} onClick={() => change(i, 1)} className="p-2"><PlusIcon className="size-3.5" aria-hidden="true" /></button>
                  </span>
                  <span className="font-mono text-lg font-bold text-foreground">{pretty(formula)}</span>
                </span>
              </React.Fragment>
            ))}
          </div>
          <table className="text-sm">
            <thead>
              <tr className="text-left text-muted-foreground"><th className="pr-6 font-medium">{x.atom}</th><th className="pr-6 font-medium">{x.left}</th><th /><th className="pl-6 font-medium">{x.right}</th></tr>
            </thead>
            <tbody>
              {Object.keys(left).map((el) => (
                <tr key={el} className="border-t border-border text-foreground">
                  <td className="py-1 pr-6 font-bold">{el}</td><td className="pr-6">{left[el]}</td>
                  <td className={left[el] === right[el] ? "text-primary" : "text-rose-500"}>{left[el] === right[el] ? "=" : "≠"}</td>
                  <td className="pl-6">{right[el]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : mode === "mass" ? (
        <>
          <p className="break-words font-mono font-bold text-foreground">{reaction.equation}</p>
          <p className="text-sm text-foreground">{x.massHint(question.given, pretty(reaction.reactants[0]), pretty(reaction.products[question.index]))}</p>
          <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); const n = Number(value.replace(",", ".")); if (!result && value) finish(Math.abs(n - Number(question.answer)) <= Math.max(0.05, Number(question.answer) * 0.01)); }}>
            <input inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} aria-label="g" className="w-32 rounded-xl border border-border bg-background px-3 py-2 text-foreground" />
            <span className="self-center text-muted-foreground">g</span>
            <Button type="submit" size="sm">{x.check}</Button>
          </form>
        </>
      ) : (
        <>
          <p className="break-words font-mono font-bold text-foreground">
            {mode === "predict"
              ? reaction.equation.replace(/[↓↑]/g, "")
              : `${species.map((f, i) => (i === question.index ? "?" : pretty(f))).slice(0, split).join(" + ")} → ${reaction.products.map(pretty).join(" + ")}`}
          </p>
          <p className="text-sm text-muted-foreground">{mode === "predict" ? x.predictHint : x.reagentHint}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {question.options.map((option) => (
              <button key={option} type="button" disabled={Boolean(result)} onClick={() => { setValue(option); finish(option === question.answer); }} className={cn("rounded-xl border px-3 py-2.5 text-left text-sm font-semibold text-foreground", result && option === question.answer ? "border-primary bg-primary/10" : result && option === value ? "border-rose-500 bg-rose-500/10" : "border-border bg-background hover:border-primary")}>
                {option}
              </button>
            ))}
          </div>
        </>
      )}

      <div aria-live="polite" className="text-sm font-bold">
        {result === "right" ? <span className="text-primary">{x.right_}</span> : null}
        {result === "wrong" ? <span className="text-rose-500">{x.wrong} </span> : null}
        {result === "wrong" || result === "shown" ? <span className="text-foreground">{x.answer}: {mode === "balance" ? reaction.equation : mode === "mass" ? `${question.answer} g` : question.answer}</span> : null}
      </div>
      <div className="flex flex-wrap gap-2">
        {!result ? <Button type="button" size="sm" variant="outline" onClick={() => { setResult("shown"); onResult(false); }}>{x.show}</Button> : null}
        <Button type="button" size="sm" variant={result ? "default" : "outline"} onClick={onNext}>{x.next}</Button>
      </div>
    </div>
  );
}

export function StudyTasks() {
  const x: Words = TEXT[asLang(useLocale())];
  const [mode, setMode] = React.useState<TrainerMode | null>(null);
  const [question, setQuestion] = React.useState<Question | null>(null);
  const [round, setRound] = React.useState(0);
  const [score, setScore] = React.useState({ solved: 0, streak: 0 });
  const [done, setDone] = React.useState<string[]>([]);

  // Saved progress is read after mount so the server and first client render match.
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setScore(read(SCORE_KEY, { solved: 0, streak: 0 }));
      const equations = new Set(read<{ equation: string }[]>(JOURNAL_KEY, []).map((e) => e.equation));
      setDone(TASKS.filter((task) => equations.has(equationOf(task))).map((task) => task.reaction));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const start = (next: TrainerMode) => {
    setMode(next);
    setQuestion(makeQuestion(next));
    setRound((n) => n + 1);
  };
  const onResult = (ok: boolean) => {
    const next = { solved: score.solved + (ok ? 1 : 0), streak: ok ? score.streak + 1 : 0 };
    setScore(next);
    try {
      localStorage.setItem(SCORE_KEY, JSON.stringify(next));
    } catch {
      // Private mode: the score just won't persist.
    }
  };

  const points = TASKS.filter((task) => done.includes(task.reaction)).reduce((sum, task) => sum + task.points, 0);
  const groups = [...new Set(TASKS.map((task) => task.group))];

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-black text-foreground">{x.trainer}</h2>
          <p className="text-sm text-muted-foreground">{x.solved}: {score.solved} · {x.streak}: {score.streak}</p>
        </div>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {MODES.map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => start(m)} className={cn("rounded-xl border px-3 py-3 text-sm font-bold text-foreground", mode === m ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary")}>{x[m]}</button>
          ))}
        </div>
        {mode && question ? <Trainer key={round} x={x} question={question} mode={mode} onResult={onResult} onNext={() => start(mode)} /> : null}
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-black text-foreground">{x.practical}</h2>
          <p className="text-sm text-muted-foreground">{done.length} / {TASKS.length} {x.done} · {points} {x.points}</p>
        </div>
        {x.note ? <p className="text-sm text-muted-foreground">{x.note}</p> : null}
        {groups.map((group) => (
          <div key={group}>
            <h3 className="mb-2 mt-4 text-sm font-bold uppercase tracking-wider text-muted-foreground">{group}</h3>
            <ul className="grid gap-2 lg:grid-cols-2">
              {TASKS.filter((task) => task.group === group).map((task) => {
                const ok = done.includes(task.reaction);
                return (
                  <li key={task.reaction} className="rounded-xl border border-border bg-card p-3">
                    <div className="flex items-start gap-2">
                      {ok ? <CheckCircle2Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-label={x.done} /> : <CircleIcon className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />}
                      <div className="min-w-0 flex-1">
                        <p className="break-words font-bold text-foreground">{task.title}</p>
                        <p className="text-xs text-muted-foreground">{x.levels[task.level]}, {task.points} {x.points}</p>
                        <details className="mt-1 text-sm">
                          <summary className="cursor-pointer text-primary">{x.hint}</summary>
                          <p className="mt-1 text-muted-foreground">{task.hint}</p>
                        </details>
                        <Link href={labHref(task.reaction)} className="mt-1 inline-block text-sm font-bold text-primary hover:underline">{x.run} →</Link>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
