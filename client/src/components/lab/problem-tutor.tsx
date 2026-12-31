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

  const [stepSession, setStepSession] = React.useState<{
    problemId: string;
    inputs: Record<string, string>;
    touched: Record<string, boolean>;
    results: Record<string, { valid: boolean; feedback: string }>;
    revealedCount: number;
  }>({
    problemId: problem.id,
    inputs: {},
    touched: {},
    results: {},
    revealedCount: 1,
  });

  const isSameProblem = stepSession.problemId === problem.id;
  const inputs = isSameProblem ? stepSession.inputs : {};
  const touched = isSameProblem ? stepSession.touched : {};
  const results = isSameProblem ? stepSession.results : {};
  const revealedCount = isSameProblem ? stepSession.revealedCount : 1;

  const setInputs = React.useCallback(
    (updater: React.SetStateAction<Record<string, string>>) => {
      setStepSession((prev) => {
        const base = prev.problemId === problem.id ? prev : { problemId: problem.id, inputs: {}, touched: {}, results: {}, revealedCount: 1 };
        return { ...base, inputs: typeof updater === "function" ? updater(base.inputs) : updater };
      });
    },
    [problem.id]
  );
  const setTouched = React.useCallback(
    (updater: React.SetStateAction<Record<string, boolean>>) => {
      setStepSession((prev) => {
        const base = prev.problemId === problem.id ? prev : { problemId: problem.id, inputs: {}, touched: {}, results: {}, revealedCount: 1 };
        return { ...base, touched: typeof updater === "function" ? updater(base.touched) : updater };
      });
    },
    [problem.id]
  );
  const setResults = React.useCallback(
    (updater: React.SetStateAction<Record<string, { valid: boolean; feedback: string }>>) => {
      setStepSession((prev) => {
        const base = prev.problemId === problem.id ? prev : { problemId: problem.id, inputs: {}, touched: {}, results: {}, revealedCount: 1 };
        return { ...base, results: typeof updater === "function" ? updater(base.results) : updater };
      });
    },
    [problem.id]
  );
  const setRevealedCount = React.useCallback(
    (updater: React.SetStateAction<number>) => {
      setStepSession((prev) => {
        const base = prev.problemId === problem.id ? prev : { problemId: problem.id, inputs: {}, touched: {}, results: {}, revealedCount: 1 };
        return { ...base, revealedCount: typeof updater === "function" ? updater(base.revealedCount) : updater };
      });
    },
    [problem.id]
  );

  const [solvedCountTotal, setSolvedCountTotal] = React.useState(0);
  const inputRefs = React.useRef<Record<string, HTMLInputElement | null>>({});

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
    <div className="space-y-3.5 text-foreground">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#b0d97a]/25 to-[#8bc540]/35 text-primary">
            <Calculator className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h3 id={formHeadingId} className="text-[15px] font-bold text-foreground">
              Masala tuzish va ishlash ustaxonasi
            </h3>
            <p className="text-[11.5px] text-muted-foreground">
              Yechilgan qadamlar: <span className="font-bold text-foreground">{solvedCountTotal}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={generateRandomProblem}
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted px-2.5 py-1.5 text-[11.5px] font-semibold text-foreground hover:bg-muted"
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Yangi masala
          </button>
          {onExpandModal ? (
            <button
              type="button"
              onClick={onExpandModal}
              aria-label="Masala ustaxonasini katta oynada ochish"
              className="inline-flex items-center gap-1 rounded-lg border border-[#b0d97a]/40 bg-[#b0d97a]/12 px-2.5 py-1.5 text-[11.5px] font-semibold text-foreground hover:bg-[#b0d97a]/22"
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
          className="flex w-full items-center justify-between gap-2 rounded-xl border border-blue-400/40 bg-blue-500/12 px-3 py-2 text-left text-[12px] text-foreground hover:bg-blue-500/20"
        >
          <span className="flex items-center gap-2 font-semibold">
            <FlaskConical className="size-4 shrink-0 text-foreground" aria-hidden="true" />
            <span>
              Joriy tajribadan masala tuzish:{" "}
              <span className="font-mono text-foreground">{lastReactionEquation ?? lastReactionId}</span>
            </span>
          </span>
          <span className="shrink-0 rounded-md bg-blue-400/20 px-2 py-0.5 text-[10.5px] font-bold">Tuzish →</span>
        </button>
      ) : null}

      {/* Mode toggle: Practice vs Step-by-step Teach */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-border bg-card/80 p-1">
        <button
          type="button"
          aria-pressed={tutorMode === "practice"}
          onClick={() => setTutorMode("practice")}
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-lg py-2 text-[12.5px] font-bold transition-colors",
            tutorMode === "practice"
              ? "bg-gradient-to-r from-[#8bc540] to-[#8bc540] text-white"
              : "text-muted-foreground hover:bg-muted"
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
              ? "bg-gradient-to-r from-[#b0d97a] to-[#8bc540] text-white"
              : "text-muted-foreground hover:bg-muted"
          )}
        >
          <Sparkles className="size-3.5" aria-hidden="true" />
          O‘rgatish (yechim namunasi)
        </button>
      </div>

      {/* Problem constructor toggle & controls */}
      <div className="rounded-2xl border border-border bg-card/55 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11.5px] font-bold uppercase tracking-wider text-foreground">
            Masala konstruktori
          </span>
          <button
            type="button"
            aria-expanded={builderOpen}
            onClick={() => setBuilderOpen(!builderOpen)}
            className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-foreground hover:text-foreground"
          >
            <SlidersHorizontal className="size-3.5" aria-hidden="true" />
            {builderOpen ? "Sozlamalarni yig‘ish" : "Masala turini / sonlarni sozlash"}
          </button>
        </div>

        {builderOpen ? (
          <form onSubmit={applyCustomNumbers} aria-label="Masala parametrlarini sozlash" className="mt-3 space-y-2.5">
            <div className={cn("grid gap-2", compact ? "grid-cols-1" : "sm:grid-cols-2")}>
              <div>
                <label htmlFor={typeSelectId} className="mb-1 block text-[11.5px] font-semibold text-muted-foreground">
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
                  className="w-full rounded-xl border border-border bg-card px-2.5 py-2 text-[12.5px] text-foreground"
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
                  <label htmlFor={reactionSelectId} className="mb-1 block text-[11.5px] font-semibold text-muted-foreground">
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
                    className="w-full rounded-xl border border-border bg-card px-2.5 py-2 text-[12.5px] text-foreground"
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
                  <label htmlFor={elementSelectId} className="mb-1 block text-[11.5px] font-semibold text-muted-foreground">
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
                    className="w-full rounded-xl border border-border bg-card px-2.5 py-2 text-[12.5px] text-foreground"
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
                      ? "bg-[#b0d97a]/20 text-foreground border border-[#b0d97a]/50"
                      : "border border-border text-muted-foreground hover:text-foreground"
                  )}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <div className={cn("grid gap-2", compact ? "grid-cols-2" : "sm:grid-cols-3")}>
              <div>
                <label htmlFor={massInputId} className="mb-1 block text-[11px] font-semibold text-muted-foreground">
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
                  className="w-full rounded-lg border border-border bg-card px-2.5 py-1.5 text-[12.5px] text-foreground placeholder:text-muted-foreground"
                />
              </div>

              {config.type === "solution" ? (
                <div>
                  <label htmlFor={waterInputId} className="mb-1 block text-[11px] font-semibold text-muted-foreground">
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
                    className="w-full rounded-lg border border-border bg-card px-2.5 py-1.5 text-[12.5px] text-foreground placeholder:text-muted-foreground"
                  />
                </div>
              ) : null}

              {config.type === "stoichiometry" ? (
                <div>
                  <label htmlFor={yieldInputId} className="mb-1 block text-[11px] font-semibold text-muted-foreground">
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
                    className="w-full rounded-lg border border-border bg-card px-2.5 py-1.5 text-[12.5px] text-foreground placeholder:text-muted-foreground"
                  />
                </div>
              ) : null}

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full rounded-lg bg-gradient-to-r from-[#8bc540] to-[#8bc540] px-3 py-1.5 text-[12px] font-bold text-white hover:brightness-110"
                >
                  Masalani yangilash
                </button>
              </div>
            </div>
          </form>
        ) : null}
      </div>

      {/* Problem statement & Blackboard "Berilgan / Topish kerak" */}
      <div className="rounded-2xl border border-[#b0d97a]/30 bg-card/90 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full border border-[#b0d97a]/40 bg-[#b0d97a]/10 px-2.5 py-0.5 text-[11px] font-bold text-foreground">
            {problem.badge}
          </span>
          <span className="text-[11.5px] font-semibold text-muted-foreground">
            Bosqichlar: {solvedSteps}/{problem.steps.length}
          </span>
        </div>
        <h4 className="mt-2 text-[14.5px] font-bold text-foreground">{problem.title}</h4>
        <p className="mt-1.5 text-[13px] leading-relaxed text-foreground">{problem.statement}</p>

        <div className="mt-3 grid gap-2 rounded-xl border border-border bg-card/65 p-2.5 text-[12px] sm:grid-cols-2">
          <div>
            <p className="font-bold uppercase tracking-wider text-foreground">Berilgan:</p>
            <ul className="mt-1 space-y-0.5 font-mono text-[11.5px] text-foreground">
              {problem.given.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <div className="border-t border-border pt-2 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
            <p className="font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">Topish kerak:</p>
            <ul className="mt-1 space-y-0.5 font-mono text-[11.5px] text-foreground">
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
                      ? "border-blue-400/45 bg-blue-500/10"
                      : isCurrent
                        ? "border-[#b0d97a]/45 bg-card/65"
                        : "border-border bg-card/35"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-bold text-foreground">{step.title}</p>
                    {checkState?.valid ? (
                      <CheckCircle2 className="size-4 shrink-0 text-foreground" aria-hidden="true" />
                    ) : (
                      <button
                        type="button"
                        onClick={() => fillHintValue(index)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border px-2 py-0.5 text-[10.5px] font-semibold text-amber-700 dark:text-amber-200 hover:bg-muted"
                      >
                        <Eye className="size-3" aria-hidden="true" />
                        Ko‘rsatish
                      </button>
                    )}
                  </div>

                  <p id={stepHintId} className="mt-1 font-mono text-[11.5px] text-foreground">
                    Formula: {step.formulaHint}
                  </p>

                  <div className="mt-2">
                    <label htmlFor={stepInputId} className="mb-1 block text-[12.5px] text-foreground">
                      {step.question} <span className="text-muted-foreground">({step.unit})</span>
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
                          "min-w-0 flex-1 rounded-xl border bg-card px-3 py-2 text-[13.5px] text-foreground placeholder:text-muted-foreground",
                          isInvalid ? "border-amber-400/70" : checkState?.valid ? "border-blue-400/60" : "border-border"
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
                        className="shrink-0 rounded-xl border border-border bg-muted px-3 py-2 text-[12px] font-bold text-foreground hover:bg-muted"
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
                        checkState.valid ? "text-foreground" : "text-amber-700 dark:text-amber-200"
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
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8bc540] via-[#8bc540] to-[#8bc540] py-2.5 text-[13.5px] font-bold text-white shadow hover:brightness-110"
          >
            <CheckCircle2 className="size-4" aria-hidden="true" />
            Barcha qadamlarni tekshirish
          </button>

          {allSolved ? (
            <div role="status" aria-live="polite" className="rounded-2xl border border-blue-400/50 bg-blue-500/15 p-3.5 text-[13px] text-foreground">
              <p className="font-bold text-foreground">Ajoyib! Masalani to‘liq va to‘g‘ri ishladingiz!</p>
              <p className="mt-1 font-mono text-[12px]">{problem.finalSummary}</p>
            </div>
          ) : null}
        </form>
      ) : (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between rounded-xl border border-blue-400/30 bg-blue-500/10 px-3 py-2 text-[12px] text-foreground">
            <span className="flex items-center gap-1.5">
              <Lightbulb className="size-4 text-amber-700 dark:text-amber-300" aria-hidden="true" />
              Doskadagi yechim tartibi ({revealedCount}/{problem.steps.length} qadam ochilgan)
            </span>
            {revealedCount < problem.steps.length ? (
              <button
                type="button"
                onClick={() => setRevealedCount((c) => Math.min(problem.steps.length, c + 1))}
                className="rounded-lg bg-blue-400/20 px-2.5 py-1 font-bold text-foreground hover:bg-blue-400/30"
              >
                Keyingi qadam →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setTutorMode("practice")}
                className="rounded-lg bg-[#8bc540] px-2.5 py-1 font-bold text-white hover:brightness-110"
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
                className="rounded-2xl border border-border bg-card/60 p-3"
              >
                <p className="text-[13px] font-bold text-foreground">{step.title}</p>
                <p className="mt-1 font-mono text-[12px] text-amber-700 dark:text-amber-200">Formula: {step.formulaHint}</p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground">{step.explanation}</p>
                <p className="mt-1.5 inline-block rounded-lg bg-blue-500/15 px-2.5 py-1 font-mono text-[12px] font-bold text-foreground">
                  Natija: {step.expected} {step.unit}
                </p>
              </li>
            ))}
          </ol>

          {revealedCount >= problem.steps.length ? (
            <div className="rounded-2xl border border-[#b0d97a]/40 bg-card p-3.5">
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-primary">Yakuniy javob yozuvi</p>
              <p className="mt-1 font-mono text-[12.5px] text-foreground">{problem.finalSummary}</p>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
