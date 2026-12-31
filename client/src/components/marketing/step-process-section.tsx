import { useTranslations } from "next-intl";
import { Beaker, BookCheck, Flame, FlaskConical, Sparkles } from "lucide-react";

const STEP_STYLES = [
  {
    tone: "tone-sky",
    iconClass: "from-sky-400 to-blue-600",
    shadow: "shadow-[0_16px_30px_-16px_rgba(59,130,246,0.75)]",
    chip: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    bar: "from-sky-400 to-blue-600",
  },
  {
    tone: "tone-chemistry",
    iconClass: "from-violet-400 to-fuchsia-600",
    shadow: "shadow-[0_16px_30px_-16px_rgba(139,92,246,0.75)]",
    chip: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
    bar: "from-violet-400 to-fuchsia-600",
  },
  {
    tone: "tone-amber",
    iconClass: "from-amber-400 to-orange-500",
    shadow: "shadow-[0_16px_30px_-16px_rgba(245,158,11,0.75)]",
    chip: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    bar: "from-amber-400 to-orange-500",
  },
  {
    tone: "tone-biology",
    iconClass: "from-rose-400 to-pink-600",
    shadow: "shadow-[0_16px_30px_-16px_rgba(244,63,94,0.75)]",
    chip: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
    bar: "from-rose-400 to-pink-600",
  },
];

export function StepProcessSection() {
  const t = useTranslations("HomeV2.steps");

  const steps = [
    { num: "01", title: t("s1Title"), desc: t("s1Desc"), icon: FlaskConical },
    { num: "02", title: t("s2Title"), desc: t("s2Desc"), icon: Flame },
    { num: "03", title: t("s3Title"), desc: t("s3Desc"), icon: Beaker },
    { num: "04", title: t("s4Title"), desc: t("s4Desc"), icon: BookCheck },
  ];

  return (
    <section id="qanday-ishlaydi" className="relative overflow-hidden bg-background py-16 sm:py-24">
      <div className="pointer-events-none absolute inset-0 bg-aurora-soft" aria-hidden="true" />
      <div className="container-page relative">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px]">
            <Sparkles className="size-3.5" aria-hidden="true" />
            {t("eyebrow")}
          </span>
          <h2 className="mt-4 text-balance text-3xl font-black tracking-tight text-foreground sm:text-4xl lg:text-[44px]">
            {t("titleStart")}{" "}
            <span className="text-gradient">{t("titleHighlight")}</span>
          </h2>
        </div>

        <div className="relative mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="absolute inset-x-12 top-14 hidden h-0.5 rounded-full bg-gradient-to-r from-sky-400 via-violet-400 to-rose-400 opacity-40 lg:block" aria-hidden="true" />
          {steps.map((step, index) => {
            const Icon = step.icon;
            const style = STEP_STYLES[index];
            return (
              <div
                key={step.num}
                className={`${style.tone} lift group relative flex flex-col rounded-[28px] border border-border bg-card p-6 shadow-[var(--shadow-card)]`}
              >
                <span className={`absolute inset-x-6 top-0 h-1 rounded-b-full bg-gradient-to-r ${style.bar}`} aria-hidden="true" />
                <div className="flex items-center justify-between">
                  <span className={`pop grid size-12 place-items-center rounded-2xl bg-gradient-to-br ${style.iconClass} text-white ${style.shadow}`}>
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className={`rounded-xl px-2.5 py-1 font-mono text-2xl font-black ${style.chip}`}>{step.num}</span>
                </div>
                <h3 className="mt-5 text-base font-extrabold leading-snug text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
