"use client";

import * as React from "react";
import {
  ArrowRightIcon,
  BookmarkXIcon,
  CalendarCheckIcon,
  CheckCircle2Icon,
  FlameIcon,
  GraduationCapIcon,
  HelpCircleIcon,
  RotateCcwIcon,
  SwordsIcon,
  TrophyIcon,
  XCircleIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Question {
  id: number;
  category: "Umumiy kimyo" | "Anorganik kimyo" | "Organik kimyo" | "Hisoblashlar";
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  points: number;
}

interface ErrorEntry {
  id: string;
  topic: string;
  question: string;
  wrongAnswer: string;
  correctAnswer: string;
  explanation: string;
}

const ERROR_STORAGE_KEY = "kimyolab-error-notebook";

const QUESTIONS: Question[] = [
  {
    id: 1,
    category: "Hisoblashlar",
    question: "Sulfat kislota (H₂SO₄) dagi oltingugurtning massa ulushini (w%) toping (Ar: H=1, S=32, O=16)?",
    options: ["2.04%", "32.65%", "65.31%", "48.00%"],
    correctIndex: 1,
    explanation: "Mr(H₂SO₄) = 1*2 + 32 + 16*4 = 98 g/mol. w(S) = (32 / 98) * 100% ≈ 32.65%.",
    points: 10,
  },
  {
    id: 2,
    category: "Anorganik kimyo",
    question: "Qaysi reaktiv yordamida eritmada sulfat (SO₄²⁻) ionini oq cho‘kma orqali aniqlash mumkin?",
    options: ["AgNO₃ (Kumush nitrat)", "BaCl₂ (Bariy xlorid)", "NaOH (Natriy ishqori)", "FeCl₃ (Temir xlorid)"],
    correctIndex: 1,
    explanation: "Ba²⁺ + SO₄²⁻ → BaSO₄↓ (kislotalarda erimaydigan zich oq cho‘kma hosil bo‘ladi).",
    points: 10,
  },
  {
    id: 3,
    category: "Umumiy kimyo",
    question: "Kaliy permanganat (KMnO₄) birikmasida marganesning (Mn) oksidlanish darajasi qanchaga teng?",
    options: ["+2", "+4", "+6", "+7"],
    correctIndex: 3,
    explanation: "K(+1) + Mn(x) + 4*O(-2) = 0 => 1 + x - 8 = 0 => x = +7.",
    points: 10,
  },
  {
    id: 4,
    category: "Umumiy kimyo",
    question: "Eritmaning vodorod ionlari konsentratsiyasi [H⁺] = 10⁻³ mol/l bo‘lsa, eritmaning pH qiymati nechaga teng?",
    options: ["3", "11", "7", "10"],
    correctIndex: 0,
    explanation: "pH = -lg[H⁺] = -lg(10⁻³) = 3 (kislotali muhit).",
    points: 10,
  },
  {
    id: 5,
    category: "Organik kimyo",
    question: "Sirka aldegidi (CH₃CHO) kumush oksidining ammiakdagi eritmasi bilan reaksiyaga kirishganda nima hosil bo‘ladi ('kumush ko‘zgu' reaksiyasi)?",
    options: ["Etil spirti va suv", "Sirka kislota va metall kumush", "Metan va karbonat angidrid", "Aseton"],
    correctIndex: 1,
    explanation: "Aldegid guruh oksidlanib sirka kislota (yoki uning tuzi) va devorga yupqa qatlam bo‘lib sof kumush (Ag↓) cho‘kadi.",
    points: 10,
  },
  {
    id: 6,
    category: "Anorganik kimyo",
    question: "Qaysi metall sovuq suv bilan shiddatli reaksiyaga kirishib, vodorod gazini ajratadi va ishqor hosil qiladi?",
    options: ["Cu (Mis)", "Fe (Temir)", "Na (Natriy)", "Al (Alyuminiy)"],
    correctIndex: 2,
    explanation: "2Na + 2H₂O → 2NaOH + H₂↑. Ishqoriy metallar sovuq suv bilan juda tez va ekzotermik reaksiyaga kirishadi.",
    points: 10,
  },
];

export function ChemistryQuizTool() {
  const [currentIdx, setCurrentIdx] = React.useState(0);
  const [selectedOpt, setSelectedOpt] = React.useState<number | null>(null);
  const [isAnswered, setIsAnswered] = React.useState(false);
  const [score, setScore] = React.useState(0);
  const [streak, setStreak] = React.useState(0);
  const [completed, setCompleted] = React.useState(false);
  const [errors, setErrors] = React.useState<ErrorEntry[]>([]);
  const errorSeqRef = React.useRef(0);

  React.useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(ERROR_STORAGE_KEY) ?? "[]") as ErrorEntry[];
        setErrors(saved);
      } catch {
        // ignore
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const currentQ = QUESTIONS[currentIdx];

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    setSelectedOpt(idx);
    setIsAnswered(true);

    if (idx === currentQ.correctIndex) {
      setScore((prev) => prev + currentQ.points);
      setStreak((prev) => prev + 1);
    } else {
      setStreak(0);
      errorSeqRef.current += 1;
      const entry: ErrorEntry = {
        id: `${currentQ.id}-${errorSeqRef.current}`,
        topic: currentQ.category,
        question: currentQ.question,
        wrongAnswer: currentQ.options[idx],
        correctAnswer: currentQ.options[currentQ.correctIndex],
        explanation: currentQ.explanation,
      };
      const updated = [entry, ...errors.filter((e) => e.question !== entry.question)].slice(0, 30);
      setErrors(updated);
      try {
        localStorage.setItem(ERROR_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      void fetch("/api/error-notebook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      }).catch(() => undefined);
      toast.info("Savol 'Xatolar daftari'ga qo‘shildi!");
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < QUESTIONS.length) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOpt(null);
      setIsAnswered(false);
    } else {
      setCompleted(true);
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOpt(null);
    setIsAnswered(false);
    setScore(0);
    setStreak(0);
    setCompleted(false);
  };

  const removeError = (id: string) => {
    const next = errors.filter((e) => e.id !== id);
    setErrors(next);
    try {
      localStorage.setItem(ERROR_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-8">
      {/* Daily Challenge & Battle Banner */}
      <div className="grid gap-4 sm:grid-cols-2 max-w-4xl mx-auto">
        <div className="rounded-2xl border border-blue-500/25 bg-blue-500/10 p-4 flex items-start gap-3">
          <CalendarCheckIcon className="size-6 text-blue-500 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <span className="font-bold text-foreground block">Kunlik Challenge (+50 XP)</span>
            <p className="text-muted-foreground">
              <b>Kun reaksiyasi:</b> <code className="font-mono text-foreground">2Na + 2H₂O → 2NaOH + H₂↑</code> · Barcha 6 ta savolni xatosiz yechib kunlik streakni saqlang!
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-primary/25 bg-primary/10 p-4 flex items-start gap-3">
          <SwordsIcon className="size-6 text-primary shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <span className="font-bold text-foreground block">Fanxona Battle & Xatolar Nazorati</span>
            <p className="text-muted-foreground">
              Har bir noto‘g‘ri javob avtomatik ravishda pastdagi <b>Kimyo Xatolar Daftari</b>ga tushadi va AI izohi bilan saqlanadi.
            </p>
          </div>
        </div>
      </div>

      {completed ? (
        <div className="rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card to-cyan/10 p-8 sm:p-12 text-center shadow-card space-y-6 max-w-xl mx-auto">
          <div className="size-20 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center mx-auto text-primary">
            <TrophyIcon className="size-10 animate-bounce" />
          </div>

          <div>
            <Badge variant="accentGradient" className="text-xs uppercase">
              Test Yakunlandi
            </Badge>
            <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-foreground mt-2">
              Natijangiz: {score} / {QUESTIONS.length * 10} ball ({Math.round((score / (QUESTIONS.length * 10)) * 100)}%)
            </h3>
            <p className="text-sm text-muted-foreground mt-2">
              {score >= 50
                ? "A’lo natija! Siz DTM/BMB kimyo testlariga yuqori darajada tayyorsiz."
                : "Xatolar daftari orqali mavzularni qayta ko‘rib chiqing va bilimingizni mustahkamlang."}
            </p>
          </div>

          <Button onClick={handleRestart} variant="accentGradient" className="rounded-xl px-6 gap-2">
            <RotateCcwIcon className="size-4" />
            Testni qayta topshirish
          </Button>
        </div>
      ) : (
        <div className="rounded-3xl border border-border/80 bg-card p-6 sm:p-8 shadow-card max-w-2xl mx-auto space-y-6">
          {/* Quiz Header */}
          <div className="flex items-center justify-between border-b border-border/60 pb-4">
            <div className="flex items-center gap-2">
              <GraduationCapIcon className="size-5 text-primary" />
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Savol {currentIdx + 1} / {QUESTIONS.length}
              </span>
              <Badge variant="outline" className="text-[11px] ml-1">
                {currentQ.category}
              </Badge>
            </div>

            <div className="flex items-center gap-3 text-xs font-semibold">
              {streak > 1 && (
                <span className="flex items-center gap-1 text-amber-500 font-bold animate-pulse">
                  <FlameIcon className="size-4" /> {streak} Streak!
                </span>
              )}
              <span className="bg-primary/10 text-primary px-2.5 py-1 rounded-lg">
                {score} XP
              </span>
            </div>
          </div>

          {/* Question Text */}
          <div className="space-y-4">
            <h3 className="font-display font-bold text-lg sm:text-xl text-foreground leading-snug">
              {currentQ.question}
            </h3>

            {/* Options */}
            <div className="space-y-2.5 pt-2">
              {currentQ.options.map((opt, idx) => {
                const isCorrect = idx === currentQ.correctIndex;
                const isSelected = selectedOpt === idx;

                let btnClass = "border-border/70 hover:border-primary/50 hover:bg-muted/40 text-foreground";
                if (isAnswered) {
                  if (isCorrect) {
                    btnClass = "border-blue-500 bg-blue-500/15 text-blue-600 dark:text-blue-400 font-bold";
                  } else if (isSelected) {
                    btnClass = "border-destructive bg-destructive/15 text-destructive font-medium";
                  } else {
                    btnClass = "border-border/40 opacity-50";
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelect(idx)}
                    className={cn(
                      "w-full text-left p-4 rounded-xl border text-sm sm:text-base transition-all flex items-center justify-between group",
                      btnClass
                    )}
                  >
                    <span>{opt}</span>
                    {isAnswered && isCorrect && <CheckCircle2Icon className="size-5 text-blue-500 shrink-0" />}
                    {isAnswered && isSelected && !isCorrect && <XCircleIcon className="size-5 text-destructive shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Explanation Box */}
          {isAnswered && (
            <div className="rounded-xl border border-border/80 bg-muted/40 p-4 text-xs sm:text-sm space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-foreground">
                <HelpCircleIcon className="size-4 text-primary" />
                Izoh va yechim:
              </div>
              <p className="text-muted-foreground leading-relaxed pl-5">{currentQ.explanation}</p>
            </div>
          )}

          {/* Footer next button */}
          {isAnswered && (
            <div className="flex justify-end pt-2">
              <Button onClick={handleNext} variant="accentGradient" className="rounded-xl px-6 gap-2">
                <span>Keyingi savol</span>
                <ArrowRightIcon className="size-4" />
              </Button>
            </div>
          )}
        </div>
      )}

      {/* KIMYO XATOLAR DAFTARI (Error Notebook) */}
      <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-card max-w-4xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookmarkXIcon className="size-5 text-rose-500" />
            <h4 className="font-display font-bold text-base text-foreground">
              Kimyo Xatolar Daftari ({errors.length})
            </h4>
          </div>
          <Badge variant="outline" className="text-xs">
            Spaced Repetition
          </Badge>
        </div>

        {errors.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Hozircha xatolar yo‘q! Test ishlaganingizda noto‘g‘ri belgilangan savollar avtomatik shu daftarga tushadi.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {errors.map((err) => (
              <div key={err.id} className="rounded-2xl border border-rose-500/25 bg-rose-500/5 p-4 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <Badge variant="destructive" className="text-[10px]">
                    {err.topic}
                  </Badge>
                  <button
                    type="button"
                    onClick={() => removeError(err.id)}
                    className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    ✓ O‘zlashtirdim
                  </button>
                </div>
                <p className="font-bold text-foreground">{err.question}</p>
                <p className="text-rose-500">Tanlangan xato javob: {err.wrongAnswer}</p>
                <p className="text-blue-600 dark:text-blue-400 font-semibold">
                  To‘g‘ri javob: {err.correctAnswer}
                </p>
                <p className="text-muted-foreground pt-1 border-t border-border/50">{err.explanation}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
