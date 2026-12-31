import { ArrowRightIcon, AtomIcon, DnaIcon, FlaskConicalIcon, LayersIcon, PlayIcon, SparklesIcon } from "lucide-react";
import { IconBadge } from "@/components/shared/icon-badge";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { asLang } from "@/lib/science/i18n";
import { LAB_CARDS, labHref } from "@/lib/science/sims";
import { SubjectCards } from "@/components/science/subject-cards";
import { HeroDemo } from "./hero-demo";

const TEXT = {
  uz: { pick: "Fanni tanlang va boshlang", pickSub: "Uch fan, bitta zamonaviy laboratoriya. Har bir tajriba qadam-baqadam tushuntiriladi.", physics: "Fizika", chemistry: "Kimyo", biology: "Biologiya", count: "70 ta tajriba", open: "Barchasini ochish", how: "Qanday ishlaydi?", start: "Hozir boshlash", exp: "tajriba", el: "element", sub: "fan", tools: "Yana nimalar bor" },
  ru: { pick: "Выберите предмет и начните", pickSub: "Три предмета, одна современная лаборатория. Каждый опыт объясняется шаг за шагом.", physics: "Физика", chemistry: "Химия", biology: "Биология", count: "70 опытов", open: "Открыть все", how: "Как это работает?", start: "Начать сейчас", exp: "опытов", el: "элементов", sub: "предмета", tools: "Что ещё есть" },
  en: { pick: "Pick a subject and start", pickSub: "Three subjects, one modern lab. Every experiment is explained step by step.", physics: "Physics", chemistry: "Chemistry", biology: "Biology", count: "70 experiments", open: "Open all", how: "How does it work?", start: "Start now", exp: "experiments", el: "elements", sub: "subjects", tools: "More to explore" },
};

const DOT = { physics: "bg-blue-500", chemistry: "bg-violet-500", biology: "bg-rose-500" };
const RIBBON_TONE = { physics: "hover:border-blue-400 hover:bg-blue-500", chemistry: "hover:border-violet-400 hover:bg-violet-500", biology: "hover:border-rose-400 hover:bg-rose-500" };
const STAT_STYLES = [
  { icon: FlaskConicalIcon, tone: "tone-lime" },
  { icon: AtomIcon, tone: "tone-sky" },
  { icon: LayersIcon, tone: "tone-violet" },
];

export async function KimyoLabHero({ isPilot }: { isPilot: boolean }) {
  const t = await getTranslations("HeroV2");
  const lang = asLang(await getLocale());
  const x = TEXT[lang];

  const ribbon = (["physics", "chemistry", "biology"] as const).flatMap((id) => LAB_CARDS.filter((card) => card.subject === id).slice(0, 6));
  const stats = [
    [String(LAB_CARDS.length), x.exp],
    ["118", x.el],
    ["3", x.sub],
  ];

  return (
    <>
      <section className="landing-hero relative isolate overflow-hidden pb-14 pt-10 sm:pb-16 sm:pt-14 lg:pb-24 lg:pt-16">
        <div className="pointer-events-none absolute -left-24 top-10 -z-10 size-72 rounded-full bg-lime-400/20 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-16 top-24 -z-10 size-80 rounded-full bg-sky-400/15 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 -z-10 size-72 rounded-full bg-violet-400/15 blur-3xl" aria-hidden="true" />

        <div className="container-page grid items-center gap-12 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10 xl:gap-14">
          <div className="min-w-0">
            {isPilot ? (
              <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-lime-500/25 bg-card/80 px-4 py-2 text-xs font-bold text-foreground shadow-[0_10px_24px_-16px_rgba(15,23,42,0.35)] backdrop-blur">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-lime-500 opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-lime-500" />
                </span>
                <SparklesIcon className="size-3.5 text-primary" aria-hidden="true" />
                {t("pilotBadge")}
              </p>
            ) : null}

            <h1 className="text-[34px] font-black leading-[1.12] text-foreground sm:text-5xl xl:text-[58px]">
              {t("titleLine1")}{" "}
              <span className="hero-mark">
                {t("titleHighlight")} {t("titleLine2End")}
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">{t("description")}</p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/labs"
                className="btn-brand group inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-4 text-base font-black text-white"
              >
                <PlayIcon className="size-4 fill-current" aria-hidden="true" />
                {x.start}
                <ArrowRightIcon className="nudge size-5" aria-hidden="true" />
              </Link>
              <Link
                href="/#qanday-ishlaydi"
                className="group inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card/80 px-8 py-4 text-base font-bold text-foreground shadow-[0_10px_26px_-18px_rgba(15,23,42,0.35)] backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:bg-card"
              >
                <span className="grid size-7 place-items-center rounded-full bg-accent text-accent-foreground transition-transform duration-300 group-hover:scale-110">
                  <PlayIcon className="size-3 fill-current" aria-hidden="true" />
                </span>
                {x.how}
              </Link>
            </div>

            <dl className="mt-10 grid max-w-xl grid-cols-3 gap-3">
              {stats.map(([value, label], index) => {
                const meta = STAT_STYLES[index];
                const StatIcon = meta.icon;
                return (
                  <div
                    key={label}
                    className={`${meta.tone} group rounded-2xl border border-border/80 bg-card/75 p-3 shadow-[0_12px_28px_-20px_rgba(15,23,42,0.35)] backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--tone)_45%,var(--border))] sm:p-4`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-[var(--tone-soft)] text-[var(--tone)] transition-transform duration-300 group-hover:scale-110 sm:size-9">
                        <StatIcon className="size-4" aria-hidden="true" />
                      </span>
                      <dt className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground sm:text-xs">{label}</dt>
                    </div>
                    <dd className="mt-2.5 font-heading text-2xl font-black tabular-nums text-foreground sm:text-[30px]">{value}</dd>
                  </div>
                );
              })}
            </dl>
          </div>

          <div className="relative mx-auto w-full min-w-0 max-w-[34rem] lg:max-w-none">
            <div className="pointer-events-none absolute -inset-6 -z-10 rounded-[3rem] bg-[conic-gradient(from_140deg_at_50%_50%,rgba(132,204,22,0.28),rgba(59,130,246,0.24),rgba(139,92,246,0.24),rgba(132,204,22,0.28))] blur-2xl" aria-hidden="true" />
            <span className="art-float absolute -left-5 -top-6 z-10 hidden items-center gap-2.5 rounded-2xl border border-border bg-card/95 py-2 pl-2 pr-4 text-sm font-black text-foreground shadow-[0_18px_34px_-20px_rgba(15,23,42,0.45)] backdrop-blur sm:flex" aria-hidden="true">
              <IconBadge icon={AtomIcon} tone="blue" className="!size-8" />
              <span className="font-mono text-[13px]">T = 2π√(L/g)</span>
            </span>
            <span className="art-float absolute -right-4 top-[38%] z-10 hidden items-center gap-2.5 rounded-2xl border border-border bg-card/95 py-2 pl-2 pr-4 text-sm font-black text-foreground shadow-[0_18px_34px_-20px_rgba(15,23,42,0.45)] backdrop-blur [animation-delay:1.2s] sm:flex" aria-hidden="true">
              <IconBadge icon={FlaskConicalIcon} tone="violet" className="!size-8" />
              <span className="font-mono text-[13px]">2H₂ + O₂ → 2H₂O</span>
            </span>
            <span className="art-float absolute -bottom-5 left-6 z-10 hidden items-center gap-2.5 rounded-2xl border border-border bg-card/95 py-2 pl-2 pr-4 text-sm font-black text-foreground shadow-[0_18px_34px_-20px_rgba(15,23,42,0.45)] backdrop-blur [animation-delay:2.1s] sm:flex" aria-hidden="true">
              <IconBadge icon={DnaIcon} tone="pink" className="!size-8" />
              <span className="font-mono text-[13px]">DNK · A–T · G–C</span>
            </span>
            <HeroDemo lang={lang} />
          </div>
        </div>
      </section>

      {/* A slow ribbon of real experiments; the list is doubled so the loop has no seam */}
      <div className="relative overflow-hidden border-y border-border/70 bg-card/70 py-4 backdrop-blur">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-background to-transparent" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-background to-transparent" aria-hidden="true" />
        <ul className="ribbon flex w-max gap-3 pr-3">
          {[...ribbon, ...ribbon].map((card, index) => (
            <li key={`${card.id}-${index}`} aria-hidden={index >= ribbon.length || undefined}>
              <Link
                href={labHref(card)}
                prefetch={false}
                tabIndex={index >= ribbon.length ? -1 : undefined}
                className={`flex items-center gap-2 whitespace-nowrap rounded-full border border-border bg-background px-4 py-2 text-sm font-bold text-foreground shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:text-white ${RIBBON_TONE[card.subject]}`}
              >
                <span className={`size-2 rounded-full ${DOT[card.subject]}`} aria-hidden="true" />
                {card.title[lang]}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <section className="relative overflow-hidden py-16 sm:py-24">
        <div className="pointer-events-none absolute inset-0 bg-aurora-soft" aria-hidden="true" />
        <div className="container-page relative">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px]">
              <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
              {x.count}
            </span>
            <h2 className="mt-4 text-balance text-3xl font-black text-foreground sm:text-4xl lg:text-[44px]">{x.pick}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground sm:text-base">{x.pickSub}</p>
          </div>
          <SubjectCards />
        </div>
      </section>
    </>
  );
}
