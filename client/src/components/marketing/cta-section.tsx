"use client";

import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, AtomIcon, DnaIcon, FlaskConicalIcon, PlayIcon, Sparkles } from "lucide-react";
import { Link } from "@/i18n/navigation";

const BADGES = {
  uz: ["3 fan", "210 tajriba", "118 element"],
  ru: ["3 предмета", "210 опытов", "118 элементов"],
  en: ["3 subjects", "210 experiments", "118 elements"],
};

const SUBJECT_LABELS = {
  uz: { physics: "Fizika", biology: "Biologiya" },
  ru: { physics: "Физика", biology: "Биология" },
  en: { physics: "Physics", biology: "Biology" },
};

export function CtaSection() {
  const t = useTranslations("HomeV2.cta");
  const locale = useLocale() as keyof typeof BADGES;
  const badges = BADGES[locale] ?? BADGES.uz;
  const labels = SUBJECT_LABELS[locale] ?? SUBJECT_LABELS.uz;

  return (
    <section className="relative overflow-hidden bg-background px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
      <div className="relative mx-auto max-w-[82rem] overflow-hidden rounded-[32px] border border-white/10 hero-glow px-6 py-12 text-white shadow-[0_36px_80px_-36px_rgba(8,11,20,0.8)] sm:px-10 sm:py-14 lg:px-14 lg:py-20">
        <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-70" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-lime-400/25 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-28 right-10 size-72 rounded-full bg-violet-500/25 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full border border-white/10" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-6 -top-10 size-56 rounded-full border border-dashed border-lime-300/25" aria-hidden="true" />

        <div className="relative grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-lime-300/25 bg-lime-300/10 px-3.5 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-lime-200">
              <Sparkles className="size-3.5" aria-hidden="true" />
              {t("eyebrow")}
            </span>
            <h2 className="mt-5 text-balance text-3xl font-black leading-[1.08] tracking-tight sm:text-4xl lg:text-[52px]">
              {t("titleStart")}{" "}
              <span className="bg-gradient-to-r from-lime-300 via-emerald-300 to-sky-300 bg-clip-text text-transparent">
                {t("titleHighlight")}
              </span>
            </h2>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-slate-300 sm:text-[17px]">
              {t("description")}
            </p>

            <div className="mt-7 flex flex-wrap gap-2">
              {badges.map((badge, index) => (
                <span
                  key={badge}
                  className={`inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-bold backdrop-blur ${
                    index === 0 ? "text-sky-200" : index === 1 ? "text-lime-200" : "text-violet-200"
                  }`}
                >
                  <span className={`size-1.5 rounded-full ${index === 0 ? "bg-sky-300" : index === 1 ? "bg-lime-300" : "bg-violet-300"}`} aria-hidden="true" />
                  {badge}
                </span>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/virtual-lab"
                className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-lime-300 px-7 py-4 text-sm font-black text-slate-950 shadow-[0_18px_36px_-16px_rgba(163,230,53,0.8)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-lime-200 active:translate-y-0 active:scale-[0.98]"
              >
                <PlayIcon className="size-4 fill-current" aria-hidden="true" />
                {t("primaryCta")}
                <ArrowRight className="nudge size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/features"
                className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/[0.06] px-7 py-4 text-sm font-bold text-white backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-white/35 hover:bg-white/[0.12] active:translate-y-0 active:scale-[0.98]"
              >
                {t("secondaryCta")}
              </Link>
            </div>
          </div>

          <div className="relative mx-auto hidden h-[22rem] w-full max-w-sm lg:block" aria-hidden="true">
            <div className="art-spin absolute inset-0 rounded-full border border-dashed border-white/15" />
            <div className="absolute inset-6 rounded-full border border-white/10" />
            <div className="absolute left-1/2 top-1/2 size-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime-400/20 blur-3xl" />

            <div className="absolute left-1/2 top-1/2 flex size-52 -translate-x-1/2 -translate-y-1/2 rotate-3 items-center justify-center rounded-[2.25rem] border border-white/15 bg-white/[0.07] p-8 shadow-[0_30px_60px_-24px_rgba(0,0,0,0.7)] backdrop-blur-xl transition-transform duration-500 hover:rotate-0">
              <svg viewBox="0 0 120 120" className="size-full drop-shadow-[0_12px_20px_rgba(163,230,53,0.35)]">
                <path d="M49 22 L49 48 L26 94 Q23 102 32 102 L88 102 Q97 102 94 94 L71 48 L71 22" fill="rgba(163,230,53,0.1)" stroke="#bef264" strokeWidth="3" strokeLinejoin="round" />
                <path d="M36 74 L84 74 L92 92 Q94 99 86 99 L34 99 Q26 99 28 92 Z" fill="rgba(163,230,53,0.7)" />
                <rect x="44" y="18" width="32" height="5" rx="2.5" fill="#bef264" />
                <circle cx="52" cy="86" r="3.5" fill="#ecfccb" />
                <circle cx="68" cy="82" r="2.5" fill="#FFFFFF" opacity="0.85" />
                <circle cx="76" cy="90" r="2" fill="#FFFFFF" opacity="0.6" />
              </svg>
            </div>

            <span className="art-float absolute left-0 top-6 inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-[#0f1b30]/90 px-3.5 py-2.5 text-xs font-black text-white shadow-xl backdrop-blur">
              <span className="grid size-7 place-items-center rounded-lg bg-blue-500/25 text-blue-300"><AtomIcon className="size-4" /></span>
              {labels.physics}
            </span>
            <span className="art-float absolute right-0 top-16 inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-[#0f1b30]/90 px-3.5 py-2.5 text-xs font-black text-white shadow-xl backdrop-blur [animation-delay:1s]">
              <span className="grid size-7 place-items-center rounded-lg bg-violet-500/25 text-violet-300"><FlaskConicalIcon className="size-4" /></span>
              2H₂ + O₂ → 2H₂O
            </span>
            <span className="art-float absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-[#0f1b30]/90 px-3.5 py-2.5 text-xs font-black text-white shadow-xl backdrop-blur [animation-delay:1.8s]">
              <span className="grid size-7 place-items-center rounded-lg bg-rose-500/25 text-rose-300"><DnaIcon className="size-4" /></span>
              {labels.biology}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
