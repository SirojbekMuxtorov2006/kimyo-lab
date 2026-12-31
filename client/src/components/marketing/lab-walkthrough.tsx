"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import { ArrowRightIcon, BeakerIcon, BookOpenIcon, EyeIcon, FlameIcon, FlaskConicalIcon, SaveIcon } from "lucide-react";
import { IconBadge } from "@/components/shared/icon-badge";
import { Link } from "@/i18n/navigation";
import { asLang } from "@/lib/science/i18n";
import { cn } from "@/lib/utils";

const ICONS = [FlaskConicalIcon, BeakerIcon, FlameIcon, EyeIcon, BookOpenIcon, SaveIcon];
/** What the bench shows at each step, using the marble + acid experiment. */
const SAMPLES = ["CaCO₃  ·  HCl", "CaCO₃ → ⚗ ← HCl", "t = 20 °C", "CO₂ ↑ ↑ ↑", "CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑", "✓ CO₂"];

const TEXT = {
  uz: { title: "Bitta tajriba: moddadan tushuntirishgacha", description: "Qadamni tanlang va tajriba qanday borishini ko‘ring.", cta: "Shu tajribani ochish", note: "Bu o‘quv modeli.", steps: [["Moddalarni tanlang", "Kerakli reaktivlarni katalogdan toping."], ["Qurilmani yig‘ing", "Idish va asboblarni ish stoliga qo‘ying."], ["Sharoitni belgilang", "Kerak bo‘lsa qizdirishni yoqing."], ["O‘zgarishni kuzating", "Gaz, cho‘kma yoki rang o‘zgarishini ko‘ring."], ["Reaksiyani tahlil qiling", "Tenglama va tushuntirishni o‘qing."], ["Natijani saqlang", "Tajriba jurnalida va kabinetda qoladi."]] },
  ru: { title: "Один опыт: от вещества до объяснения", description: "Выберите шаг и посмотрите, как проходит эксперимент.", cta: "Открыть этот опыт", note: "Это учебная модель.", steps: [["Выберите вещества", "Найдите нужные реактивы в каталоге."], ["Соберите установку", "Поставьте сосуд и приборы на стол."], ["Задайте условия", "При необходимости включите нагрев."], ["Наблюдайте изменения", "Газ, осадок или изменение цвета."], ["Разберите реакцию", "Прочитайте уравнение и объяснение."], ["Сохраните результат", "Он останется в журнале и кабинете."]] },
  en: { title: "One experiment, from substance to explanation", description: "Pick a step to see how an experiment goes.", cta: "Open this experiment", note: "This is a teaching model.", steps: [["Choose substances", "Find the reagents you need in the catalogue."], ["Build the setup", "Put a vessel and tools on the bench."], ["Set conditions", "Turn on heating when needed."], ["Watch the change", "Gas, precipitate or a colour change."], ["Understand the reaction", "Read the equation and explanation."], ["Save the result", "It stays in your journal and dashboard."]] },
};

export function LabWalkthrough() {
  const x = TEXT[asLang(useLocale())];
  const [step, setStep] = React.useState(0);

  return (
    <section className="bg-background py-14 sm:py-20">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-black text-foreground sm:text-4xl">{x.title}</h2>
          <p className="mt-3 text-muted-foreground">{x.description}</p>
        </div>
        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {x.steps.map(([title], i) => (
              <li key={title}>
                <button
                  type="button"
                  aria-pressed={i === step}
                  onClick={() => setStep(i)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left text-sm font-bold transition-colors",
                    i === step ? "border-primary bg-primary/10 text-foreground" : "border-border bg-card text-muted-foreground hover:border-primary"
                  )}
                >
                  <span className={cn("grid size-8 shrink-0 place-items-center rounded-full font-mono", i === step ? "bg-primary text-primary-foreground" : "bg-muted")}>{i + 1}</span>
                  {title}
                </button>
              </li>
            ))}
          </ol>
          <div className="flex min-w-0 flex-col items-center justify-center gap-5 rounded-3xl border border-border bg-card p-6 text-center shadow-sm sm:p-10">
            <IconBadge icon={ICONS[step]} className="!size-24" />
            <h3 className="text-xl font-black text-foreground">{x.steps[step][0]}</h3>
            <p className="max-w-md text-muted-foreground">{x.steps[step][1]}</p>
            <p className="max-w-full break-words rounded-2xl bg-muted px-5 py-3 font-mono text-sm font-bold text-foreground">{SAMPLES[step]}</p>
            <Link href="/virtual-lab?exp=reagents" className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">
              {x.cta} <ArrowRightIcon className="size-4" aria-hidden="true" />
            </Link>
            <p className="text-xs text-muted-foreground">{x.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
