"use client";

import * as React from "react";
import {
  BookOpenCheck,
  Calculator,
  CheckCircle2,
  Eye,
  FlaskConical,
  HelpCircle,
  Lightbulb,
  Maximize2,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { elements } from "@/data/elements";
import {
  PROBLEM_TYPE_LABELS,
  STOICHIOMETRY_TEMPLATES,
  buildChemistryProblem,
  checkProblemStep,
  pickRandomElementSymbol,
  type ChemistryProblem,
  type ProblemBuildConfig,
  type ProblemDifficulty,
  type ProblemType,
} from "@/lib/lab/problems";
import { cn } from "@/lib/utils";

type TutorMode = "practice" | "teach";

interface ProblemTutorProps {
  config: ProblemBuildConfig;
  onConfigChange: (next: ProblemBuildConfig) => void;
  lastReactionId?: string | null;
  lastReactionEquation?: string | null;
  selectedElementSymbol: string;
  compact?: boolean;
  onExpandModal?: () => void;
}

const DIFFICULTIES: { id: ProblemDifficulty; label: string }[] = [
  { id: "easy", label: "Oson" },
  { id: "medium", label: "O‘rta" },
  { id: "hard", label: "Murakkab (unum)" },
];

export function ProblemTutor({
  config,
  onConfigChange,
  lastReactionId,
  lastReactionEquation,
  selectedElementSymbol,
  compact = false,
  onExpandModal,
}: ProblemTutorProps) {
  const formHeadingId = React.useId();
  const typeSelectId = React.useId();
  const elementSelectId = React.useId();
  const reactionSelectId = React.useId();
  const massInputId = React.useId();
  const waterInputId = React.useId();
  const yieldInputId = React.useId();

  const [tutorMode, setTutorMode] = React.useState<TutorMode>("practice");
  const [builderOpen, setBuilderOpen] = React.useState(!compact);
  const [customMass, setCustomMass] = React.useState("");
  const [customWater, setCustomWater] = React.useState("");
  const [customYield, setCustomYield] = React.useState("");

  const problem: ChemistryProblem = React.useMemo(() => buildChemistryProblem(config), [config]);

  const [inputs, setInputs] = React.useState<Record<string, string>>({});
  const [touched, setTouched] = React.useState<Record<string, boolean>>({});
  const [results, setResults] = React.useState<Record<string, { valid: boolean; feedback: string }>>({});
  const [revealedCount, setRevealedCount] = React.useState(1);
  const [solvedCountTotal, setSolvedCountTotal] = React.useState(0);
  const inputRefs = React.useRef<Record<string, HTMLInputElement | null>>({});

  // Reset step states when a new problem is built
  React.useEffect(() => {
    setInputs({});
    setTouched({});
    setResults({});
    setRevealedCount(1);
  }, [problem.id]);

  const solvedSteps = problem.steps.filter((s) => results[s.id]?.valid).length;
  const allSolved = solvedSteps === problem.steps.length;
  const activeStepIndex = problem.steps.findIndex((s) => !results[s.id]?.valid);

  function applyCustomNumbers(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const m = parseFloat(customMass.replace(",", "."));
    const w = parseFloat(customWater.replace(",", "."));
    const y = parseFloat(customYield.replace(",", "."));
    onConfigChange({
      ...config,
      massGrams: Number.isFinite(m) && m > 0 ? m : undefined,
      waterMassGrams: Number.isFinite(w) && w > 0 ? w : undefined,
      yieldPercent: Number.isFinite(y) && y > 0 && y <= 100 ? y : undefined,
    });
  }

  function generateRandomProblem() {
    const types: ProblemType[] = ["stoichiometry", "atom", "moles", "mass-fraction", "solution"];
    const randomType = types[Math.floor(Math.random() * types.length)];
    const randomSym = pickRandomElementSymbol();
    const randomTpl = STOICHIOMETRY_TEMPLATES[Math.floor(Math.random() * STOICHIOMETRY_TEMPLATES.length)];
    const randomMult = [0.5, 0.8, 1.2, 1.5, 2][Math.floor(Math.random() * 5)];

    setCustomMass("");
    setCustomWater("");
    setCustomYield("");
    onConfigChange({
      type: randomType,
      difficulty: config.difficulty ?? "medium",
      elementSymbol: randomSym,
      reactionId: randomTpl.reactionId,
      massGrams: Math.round(randomTpl.defaultMass * randomMult * 10) / 10,
    });
  }

  function buildFromCurrentExperiment() {
    if (!lastReactionId) return;
    setCustomMass("");
    onConfigChange({
      ...config,
      type: "stoichiometry",
      reactionId: lastReactionId,
      massGrams: undefined,
    });
  }

  function handleStepInput(stepId: string, value: string) {
    setInputs((prev) => ({ ...prev, [stepId]: value }));
    // Clear existing error state while typing (per modern forms validation UX)
    if (results[stepId] && !results[stepId].valid) {
      setResults((prev) => {
        const next = { ...prev };
        delete next[stepId];
        return next;
      });
    }
  }

  function handleStepBlur(stepIndex: number) {
    const step = problem.steps[stepIndex];
    const val = inputs[step.id] ?? "";
    if (!val.trim()) return;
    setTouched((prev) => ({ ...prev, [step.id]: true }));
    const res = checkProblemStep(step, val);
    setResults((prev) => {
      const wasValid = prev[step.id]?.valid;
      if (res.valid && !wasValid) setSolvedCountTotal((n) => n + 1);
      return { ...prev, [step.id]: { valid: res.valid, feedback: res.feedback } };
    });
  }

  function handlePracticeSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    let firstInvalidId: string | null = null;
    let newlySolved = 0;
    const nextResults: Record<string, { valid: boolean; feedback: string }> = { ...results };

    for (const step of problem.steps) {
      const res = checkProblemStep(step, inputs[step.id] ?? "");
      if (res.valid && !results[step.id]?.valid) newlySolved += 1;
      nextResults[step.id] = { valid: res.valid, feedback: res.feedback };
      if (!res.valid && !firstInvalidId) firstInvalidId = step.id;
    }

    setResults(nextResults);
    if (newlySolved > 0) setSolvedCountTotal((n) => n + newlySolved);
    if (firstInvalidId) {
      inputRefs.current[firstInvalidId]?.focus();
    }
  }

  function fillHintValue(stepIndex: number) {
    const step = problem.steps[stepIndex];
    const strVal = String(step.expected);
    setInputs((prev) => ({ ...prev, [step.id]: strVal }));
    setResults((prev) => ({
      ...prev,
      [step.id]: { valid: true, feedback: `O‘rgatuvchi ko‘rsatma: ${step.explanation}` },
    }));
  }

  return (
    <div className="space-y-3.5 text-slate-100">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#20D7F5]/25 to-[#713CF4]/35 text-[#20D7F5]">
            <Calculator className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h3 id={formHeadingId} className="text-[15px] font-bold text-white">
              Masala tuzish va ishlash ustaxonasi
            </h3>
            <p className="text-[11.5px] text-slate-400">
              Yechilgan qadamlar: <span className="font-bold text-cyan-200">{solvedCountTotal}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={generateRandomProblem}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-1.5 text-[11.5px] font-semibold text-slate-200 hover:bg-white/[0.1]"
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Yangi masala
          </button>
          {onExpandModal ? (
            <button
              type="button"
              onClick={onExpandModal}
              aria-label="Masala ustaxonasini katta oynada ochish"
              className="inline-flex items-center gap-1 rounded-lg border border-[#20D7F5]/40 bg-[#20D7F5]/12 px-2.5 py-1.5 text-[11.5px] font-semibold text-cyan-200 hover:bg-[#20D7F5]/22"
            >
              <Maximize2 className="size-3.5" aria-hidden="true" />
              Keng oyna
            </button>
          ) : null}
        </div>
      </div>

      {/* Live experiment shortcut */}
      {lastReactionId ? (
        <button
          type="button"
          onClick={buildFromCurrentExperiment}
          className="flex w-full items-center justify-between gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/12 px-3 py-2 text-left text-[12px] text-emerald-100 hover:bg-emerald-500/20"
        >
          <span className="flex items-center gap-2 font-semibold">
            <FlaskConical className="size-4 shrink-0 text-emerald-300" aria-hidden="true" />
            <span>
              Joriy tajribadan masala tuzish:{" "}
              <span className="font-mono text-white">{lastReactionEquation ?? lastReactionId}</span>
            </span>
          </span>
          <span className="shrink-0 rounded-md bg-emerald-400/20 px-2 py-0.5 text-[10.5px] font-bold">Tuzish →</span>
        </button>
      ) : null}

      {/* Mode toggle: Practice vs Step-by-step Teach */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-[#071638]/80 p-1">
        <button
          type="button"
          aria-pressed={tutorMode === "practice"}
          onClick={() => setTutorMode("practice")}
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-lg py-2 text-[12.5px] font-bold transition-colors",
            tutorMode === "practice"
              ? "bg-gradient-to-r from-[#4F46E5] to-[#713CF4] text-white"
              : "text-slate-300 hover:bg-white/[0.06]"
          )}
        >
          <BookOpenCheck className="size-3.5" aria-hidden="true" />
          Mashq qilish (o‘zim yechaman)
        </button>
        <button
          type="button"
          aria-pressed={tutorMode === "teach"}
          onClick={() => setTutorMode("teach")}
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-lg py-2 text-[12.5px] font-bold transition-colors",
            tutorMode === "teach"
              ? "bg-gradient-to-r from-[#0EA5E9] to-[#2563EB] text-white"
              : "text-slate-300 hover:bg-white/[0.06]"
          )}
        >
          <Sparkles className="size-3.5" aria-hidden="true" />
          O‘rgatish (yechim namunasi)
        </button>
      </div>

      {/* Problem constructor toggle & controls */}
      <div className="rounded-2xl border border-white/10 bg-[#0B1F4D]/55 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11.5px] font-bold uppercase tracking-wider text-cyan-200/80">
            Masala konstruktori
          </span>
          <button
            type="button"
            aria-expanded={builderOpen}
            onClick={() => setBuilderOpen(!builderOpen)}
            className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-cyan-300 hover:text-white"
          >
            <SlidersHorizontal className="size-3.5" aria-hidden="true" />
            {builderOpen ? "Sozlamalarni yig‘ish" : "Masala turini / sonlarni sozlash"}
          </button>
        </div>

        {builderOpen ? (
          <form onSubmit={applyCustomNumbers} aria-label="Masala parametrlarini sozlash" className="mt-3 space-y-2.5">
            <div className={cn("grid gap-2", compact ? "grid-cols-1" : "sm:grid-cols-2")}>
              <div>
                <label htmlFor={typeSelectId} className="mb-1 block text-[11.5px] font-semibold text-slate-300">
                  Masala turi
                </label>
                <select
                  id={typeSelectId}
                  name="problem-type"
                  value={config.type}
                  onChange={(e) =>
                    onConfigChange({
                      ...config,
                      type: e.target.value as ProblemType,
                      elementSymbol: config.elementSymbol ?? selectedElementSymbol,
                      massGrams: undefined,
                    })
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#071638] px-2.5 py-2 text-[12.5px] text-white"
                >
                  {(Object.keys(PROBLEM_TYPE_LABELS) as ProblemType[]).map((key) => (
                    <option key={key} value={key}>
                      {PROBLEM_TYPE_LABELS[key].label}
                    </option>
                  ))}
                </select>
              </div>

              {config.type === "stoichiometry" ? (
                <div>
                  <label htmlFor={reactionSelectId} className="mb-1 block text-[11.5px] font-semibold text-slate-300">
                    Reaksiya tenglamasi
                  </label>
                  <select
                    id={reactionSelectId}
                    name="reaction-id"
                    value={config.reactionId ?? STOICHIOMETRY_TEMPLATES[0].reactionId}
                    onChange={(e) =>
                      onConfigChange({
                        ...config,
                        reactionId: e.target.value,
                        massGrams: undefined,
                      })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#071638] px-2.5 py-2 text-[12.5px] text-white"
                  >
                    {STOICHIOMETRY_TEMPLATES.map((t) => (
                      <option key={t.reactionId} value={t.reactionId}>
                        {t.equation}
                      </option>
                    ))}
                  </select>
                </div>
              ) : config.type !== "solution" ? (
                <div>
                  <label htmlFor={elementSelectId} className="mb-1 block text-[11.5px] font-semibold text-slate-300">
                    Element (1–118 davriy jadvaldan)
                  </label>
                  <select
                    id={elementSelectId}
                    name="element-symbol"
                    value={config.elementSymbol ?? selectedElementSymbol}
                    onChange={(e) =>
                      onConfigChange({
                        ...config,
                        elementSymbol: e.target.value,
                        massGrams: undefined,
                      })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#071638] px-2.5 py-2 text-[12.5px] text-white"
                  >
                    {elements.map((el) => (
                      <option key={el.atomicNumber} value={el.symbol}>
                        #{el.atomicNumber} {el.symbol} — {el.name.uz} (Ar={el.atomicMass})
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={(config.difficulty ?? "medium") === d.id}
                  onClick={() => onConfigChange({ ...config, difficulty: d.id })}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-[11.5px] font-semibold",
                    (config.difficulty ?? "medium") === d.id
                      ? "bg-[#20D7F5]/20 text-cyan-100 border border-[#20D7F5]/50"
                      : "border border-white/10 text-slate-400 hover:text-white"
                  )}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <div className={cn("grid gap-2", compact ? "grid-cols-2" : "sm:grid-cols-3")}>
              <div>
                <label htmlFor={massInputId} className="mb-1 block text-[11px] font-semibold text-slate-300">
                  Massa m (g)
                </label>
                <input
                  id={massInputId}
                  name="custom-mass"
                  type="text"
                  inputMode="decimal"
                  value={customMass}
                  onChange={(e) => setCustomMass(e.target.value)}
                  placeholder="Masalan: 25"
                  className="w-full rounded-lg border border-white/15 bg-[#071638] px-2.5 py-1.5 text-[12.5px] text-white placeholder:text-slate-500"
                />
              </div>

              {config.type === "solution" ? (
                <div>
                  <label htmlFor={waterInputId} className="mb-1 block text-[11px] font-semibold text-slate-300">
                    Suv massasi (g)
                  </label>
                  <input
                    id={waterInputId}
                    name="custom-water"
                    type="text"
                    inputMode="decimal"
                    value={customWater}
                    onChange={(e) => setCustomWater(e.target.value)}
                    placeholder="Masalan: 175"
                    className="w-full rounded-lg border border-white/15 bg-[#071638] px-2.5 py-1.5 text-[12.5px] text-white placeholder:text-slate-500"
                  />
                </div>
              ) : null}

              {config.type === "stoichiometry" ? (
                <div>
                  <label htmlFor={yieldInputId} className="mb-1 block text-[11px] font-semibold text-slate-300">
                    Unum η (%)
                  </label>
                  <input
                    id={yieldInputId}
                    name="custom-yield"
                    type="text"
                    inputMode="decimal"
                    value={customYield}
                    onChange={(e) => setCustomYield(e.target.value)}
                    placeholder="100 yoki 80"
                    className="w-full rounded-lg border border-white/15 bg-[#071638] px-2.5 py-1.5 text-[12.5px] text-white placeholder:text-slate-500"
                  />
                </div>
              ) : null}

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full rounded-lg bg-gradient-to-r from-[#2563EB] to-[#713CF4] px-3 py-1.5 text-[12px] font-bold text-white hover:brightness-110"
                >
                  Masalani yangilash
                </button>
              </div>
            </div>
          </form>
        ) : null}
      </div>

      {/* Problem statement & Blackboard "Berilgan / Topish kerak" */}
      <div className="rounded-2xl border border-[#20D7F5]/30 bg-[#071638]/90 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full border border-[#20D7F5]/40 bg-[#20D7F5]/10 px-2.5 py-0.5 text-[11px] font-bold text-cyan-200">
            {problem.badge}
          </span>
          <span className="text-[11.5px] font-semibold text-slate-400">
            Bosqichlar: {solvedSteps}/{problem.steps.length}
          </span>
        </div>
        <h4 className="mt-2 text-[14.5px] font-bold text-white">{problem.title}</h4>
        <p className="mt-1.5 text-[13px] leading-relaxed text-slate-200">{problem.statement}</p>

        <div className="mt-3 grid gap-2 rounded-xl border border-white/10 bg-[#0B1F4D]/65 p-2.5 text-[12px] sm:grid-cols-2">
          <div>
            <p className="font-bold uppercase tracking-wider text-emerald-300">Berilgan:</p>
            <ul className="mt-1 space-y-0.5 font-mono text-[11.5px] text-slate-200">
              {problem.given.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <div className="border-t border-white/10 pt-2 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
            <p className="font-bold uppercase tracking-wider text-amber-300">Topish kerak:</p>
            <ul className="mt-1 space-y-0.5 font-mono text-[11.5px] text-slate-200">
              {problem.find.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Step-by-step Practice OR Teach Walkthrough */}
      {tutorMode === "practice" ? (
        <form onSubmit={handlePracticeSubmit} aria-labelledby={formHeadingId} className="space-y-2.5">
          <ol className="space-y-2.5">
            {problem.steps.map((step, index) => {
              const stepInputId = `${problem.id}-${step.id}`;
              const stepHintId = `${stepInputId}-hint`;
              const stepFeedbackId = `${stepInputId}-feedback`;
              const checkState = results[step.id];
              const isInvalid = Boolean(checkState && !checkState.valid && (touched[step.id] || checkState.feedback));
              const isCurrent = index === activeStepIndex;

              return (
                <li
                  key={step.id}
                  aria-current={isCurrent ? "step" : undefined}
                  className={cn(
                    "rounded-2xl border p-3 transition-colors",
                    checkState?.valid
                      ? "border-emerald-400/45 bg-emerald-500/10"
                      : isCurrent
                        ? "border-[#20D7F5]/45 bg-[#0B1F4D]/65"
                        : "border-white/10 bg-[#0B1F4D]/35"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-bold text-white">{step.title}</p>
                    {checkState?.valid ? (
                      <CheckCircle2 className="size-4 shrink-0 text-emerald-300" aria-hidden="true" />
                    ) : (
                      <button
                        type="button"
                        onClick={() => fillHintValue(index)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/10 px-2 py-0.5 text-[10.5px] font-semibold text-amber-200 hover:bg-white/[0.08]"
                      >
                        <Eye className="size-3" aria-hidden="true" />
                        Ko‘rsatish
                      </button>
                    )}
                  </div>

                  <p id={stepHintId} className="mt-1 font-mono text-[11.5px] text-cyan-200/90">
                    Formula: {step.formulaHint}
                  </p>

                  <div className="mt-2">
                    <label htmlFor={stepInputId} className="mb-1 block text-[12.5px] text-slate-200">
                      {step.question} <span className="text-slate-400">({step.unit})</span>
                    </label>
                    <div className="flex gap-2">
                      <input
                        ref={(node) => {
                          inputRefs.current[step.id] = node;
                        }}
                        id={stepInputId}
                        name={step.id}
                        type="text"
                        inputMode="decimal"
                        enterKeyHint={index === problem.steps.length - 1 ? "done" : "next"}
                        value={inputs[step.id] ?? ""}
                        onChange={(e) => handleStepInput(step.id, e.target.value)}
                        onBlur={() => handleStepBlur(index)}
                        aria-invalid={isInvalid || undefined}
                        aria-describedby={checkState ? `${stepHintId} ${stepFeedbackId}` : stepHintId}
                        placeholder={`Qiymat (${step.unit})`}
                        className={cn(
                          "min-w-0 flex-1 rounded-xl border bg-[#071638] px-3 py-2 text-[13.5px] text-white placeholder:text-slate-500",
                          isInvalid ? "border-amber-400/70" : checkState?.valid ? "border-emerald-400/60" : "border-white/15"
                        )}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setTouched((prev) => ({ ...prev, [step.id]: true }));
                          const res = checkProblemStep(step, inputs[step.id] ?? "");
                          setResults((prev) => {
                            if (res.valid && !prev[step.id]?.valid) setSolvedCountTotal((n) => n + 1);
                            return { ...prev, [step.id]: { valid: res.valid, feedback: res.feedback } };
                          });
                        }}
                        className="shrink-0 rounded-xl border border-white/15 bg-white/[0.07] px-3 py-2 text-[12px] font-bold text-white hover:bg-white/[0.14]"
                      >
                        Tekshirish
                      </button>
                    </div>
                  </div>

                  {checkState ? (
                    <p
                      id={stepFeedbackId}
                      role="status"
                      aria-live="polite"
                      className={cn(
                        "mt-2 flex items-start gap-1.5 text-[12px] leading-relaxed",
                        checkState.valid ? "text-emerald-200" : "text-amber-200"
                      )}
                    >
                      <HelpCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                      <span>{checkState.feedback}</span>
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ol>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] via-[#713CF4] to-[#2563EB] py-2.5 text-[13.5px] font-bold text-white shadow hover:brightness-110"
          >
            <CheckCircle2 className="size-4" aria-hidden="true" />
            Barcha qadamlarni tekshirish
          </button>

          {allSolved ? (
            <div role="status" aria-live="polite" className="rounded-2xl border border-emerald-400/50 bg-emerald-500/15 p-3.5 text-[13px] text-emerald-100">
              <p className="font-bold text-white">Ajoyib! Masalani to‘liq va to‘g‘ri ishladingiz!</p>
              <p className="mt-1 font-mono text-[12px]">{problem.finalSummary}</p>
            </div>
          ) : null}
        </form>
      ) : (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-3 py-2 text-[12px] text-cyan-100">
            <span className="flex items-center gap-1.5">
              <Lightbulb className="size-4 text-amber-300" aria-hidden="true" />
              Doskadagi yechim tartibi ({revealedCount}/{problem.steps.length} qadam ochilgan)
            </span>
            {revealedCount < problem.steps.length ? (
              <button
                type="button"
                onClick={() => setRevealedCount((c) => Math.min(problem.steps.length, c + 1))}
                className="rounded-lg bg-cyan-400/20 px-2.5 py-1 font-bold text-white hover:bg-cyan-400/30"
              >
                Keyingi qadam →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setTutorMode("practice")}
                className="rounded-lg bg-[#713CF4] px-2.5 py-1 font-bold text-white hover:brightness-110"
              >
                Endi mustaqil yechish →
              </button>
            )}
          </div>

          <ol className="space-y-2">
            {problem.steps.slice(0, revealedCount).map((step, index) => (
              <li
                key={step.id}
                aria-current={index === revealedCount - 1 ? "step" : undefined}
                className="rounded-2xl border border-white/10 bg-[#0B1F4D]/60 p-3"
              >
                <p className="text-[13px] font-bold text-cyan-200">{step.title}</p>
                <p className="mt-1 font-mono text-[12px] text-amber-200">Formula: {step.formulaHint}</p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-200">{step.explanation}</p>
                <p className="mt-1.5 inline-block rounded-lg bg-emerald-500/15 px-2.5 py-1 font-mono text-[12px] font-bold text-emerald-200">
                  Natija: {step.expected} {step.unit}
                </p>
              </li>
            ))}
          </ol>

          {revealedCount >= problem.steps.length ? (
            <div className="rounded-2xl border border-[#20D7F5]/40 bg-[#071638] p-3.5">
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#20D7F5]">Yakuniy javob yozuvi</p>
              <p className="mt-1 font-mono text-[12.5px] text-white">{problem.finalSummary}</p>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
