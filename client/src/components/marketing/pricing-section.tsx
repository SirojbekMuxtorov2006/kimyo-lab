"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Building2Icon, Check, Crown, GraduationCapIcon, RocketIcon, Sparkles, UserRoundIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { trackClientEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type Billing = "monthly" | "yearly";

function formatUzs(amount: number): string {
  return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

const PLAN_STYLES = [
  {
    icon: RocketIcon,
    bar: "from-emerald-400 to-teal-400",
    iconWrap: "bg-emerald-400/15 text-emerald-300",
    audience: "text-emerald-300",
    check: "text-emerald-300",
  },
  {
    icon: GraduationCapIcon,
    bar: "",
    iconWrap: "",
    audience: "",
    check: "",
  },
  {
    icon: UserRoundIcon,
    bar: "from-amber-400 to-orange-400",
    iconWrap: "bg-amber-400/15 text-amber-300",
    audience: "text-amber-300",
    check: "text-amber-300",
  },
  {
    icon: Building2Icon,
    bar: "from-violet-400 to-fuchsia-400",
    iconWrap: "bg-violet-400/15 text-violet-300",
    audience: "text-violet-300",
    check: "text-violet-300",
  },
];

export function PricingSection() {
  const t = useTranslations("HomeV2.pricing");
  const [billing, setBilling] = React.useState<Billing>("monthly");

  const plans = [
    {
      id: "free",
      name: t("plans.freeName"),
      audience: t("plans.freeAud"),
      monthly: 0 as number | null,
      unit: t("plans.freeUnit"),
      features: [t("plans.freeF1"), t("plans.freeF2"), t("plans.freeF3")],
      cta: t("plans.freeCta"),
      href: "/virtual-lab",
      highlighted: false,
    },
    {
      id: "student_pro",
      name: t("plans.studentName"),
      audience: t("plans.studentAud"),
      monthly: 39_000 as number | null,
      unit: t("perMonth"),
      features: [t("plans.studentF1"), t("plans.studentF2"), t("plans.studentF3"), t("plans.studentF4")],
      cta: t("plans.studentCta"),
      href: "/register",
      highlighted: true,
    },
    {
      id: "teacher_pro",
      name: t("plans.teacherName"),
      audience: t("plans.teacherAud"),
      monthly: 79_000 as number | null,
      unit: t("perMonth"),
      features: [t("plans.teacherF1"), t("plans.teacherF2"), t("plans.teacherF3"), t("plans.teacherF4")],
      cta: t("plans.teacherCta"),
      href: "/register",
      highlighted: false,
    },
    {
      id: "school",
      name: t("plans.schoolName"),
      audience: t("plans.schoolAud"),
      monthly: null as number | null,
      unit: t("plans.schoolUnit"),
      features: [t("plans.schoolF1"), t("plans.schoolF2"), t("plans.schoolF3"), t("plans.schoolF4")],
      cta: t("plans.schoolCta"),
      href: "/contact?topic=school",
      highlighted: false,
    },
  ];

  return (
    <section id="narxlar" className="relative overflow-hidden bg-[#0b1220] py-16 text-white sm:py-24">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(44rem_28rem_at_8%_0%,rgba(132,204,22,0.25),transparent_66%),radial-gradient(40rem_26rem_at_94%_12%,rgba(59,130,246,0.22),transparent_66%),radial-gradient(36rem_24rem_at_55%_110%,rgba(139,92,246,0.2),transparent_70%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-50" aria-hidden="true" />

      <div className="container-page relative">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-lime-300/25 bg-lime-300/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-lime-300">
            <Sparkles className="size-3.5" aria-hidden="true" />
            {t("eyebrow")}
          </span>
          <h2 className="mt-4 text-balance text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-[44px]">
            {t("titleStart")}{" "}
            <span className="bg-gradient-to-r from-lime-300 via-emerald-300 to-sky-300 bg-clip-text text-transparent">
              {t("titleHighlight")}
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {t("subtitle")}
          </p>

          <div className="mt-7 inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.06] p-1.5 backdrop-blur">
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              aria-pressed={billing === "monthly"}
              className={cn(
                "rounded-full px-4 py-2 text-xs font-bold transition-all duration-200 sm:px-5",
                billing === "monthly" ? "bg-lime-300 text-slate-950 shadow-[0_8px_20px_-8px_rgba(163,230,53,0.8)]" : "text-slate-300 hover:text-white"
              )}
            >
              {t("monthly")}
            </button>
            <button
              type="button"
              onClick={() => setBilling("yearly")}
              aria-pressed={billing === "yearly"}
              className={cn(
                "rounded-full px-4 py-2 text-xs font-bold transition-all duration-200 sm:px-5",
                billing === "yearly" ? "bg-lime-300 text-slate-950 shadow-[0_8px_20px_-8px_rgba(163,230,53,0.8)]" : "text-slate-300 hover:text-white"
              )}
            >
              {t("yearly")}
            </button>
          </div>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan, index) => {
            const style = PLAN_STYLES[index];
            const PlanIcon = style.icon;
            const price =
              plan.monthly === null
                ? null
                : billing === "yearly"
                  ? Math.round(plan.monthly * 0.8)
                  : plan.monthly;
            return (
              <div
                key={plan.id}
                className={cn(
                  "lift relative flex flex-col justify-between overflow-hidden rounded-[28px] border p-6",
                  plan.highlighted
                    ? "border-lime-300/60 bg-[linear-gradient(165deg,#eafbc8_0%,#f7fee7_42%,#ffffff_100%)] text-slate-950 shadow-[0_32px_70px_-28px_rgba(163,230,53,0.55)] xl:-my-3 xl:py-9"
                    : "border-white/10 bg-white/[0.055] text-white shadow-[0_24px_50px_-30px_rgba(0,0,0,0.65)] backdrop-blur hover:border-white/20 hover:bg-white/[0.085]"
                )}
              >
                {plan.highlighted ? (
                  <span className="absolute right-5 top-5 inline-flex items-center gap-1 rounded-full bg-slate-950 px-3 py-1 text-[10.5px] font-bold uppercase tracking-wide text-lime-300 shadow-md">
                    <Crown className="size-3" aria-hidden="true" /> {t("popular")}
                  </span>
                ) : (
                  <span className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${style.bar}`} aria-hidden="true" />
                )}

                <div>
                  <span
                    className={cn(
                      "grid size-11 place-items-center rounded-2xl",
                      plan.highlighted ? "bg-slate-950 text-lime-300 shadow-[0_10px_20px_-10px_rgba(15,23,42,0.6)]" : style.iconWrap
                    )}
                  >
                    <PlanIcon className="size-5" aria-hidden="true" />
                  </span>
                  <p className={cn("mt-4 text-[11px] font-bold uppercase tracking-[0.12em]", plan.highlighted ? "text-lime-700" : style.audience)}>
                    {plan.audience}
                  </p>
                  <h3 className="mt-1 text-xl font-black">{plan.name}</h3>

                  <div className="mt-5 flex min-h-11 items-baseline gap-1.5">
                    {price === null ? (
                      <span className="text-[22px] font-black leading-tight">{t("customPrice")}</span>
                    ) : price === 0 ? (
                      <span className="font-heading text-4xl font-black">{t("freePrice")}</span>
                    ) : (
                      <>
                        <span className="font-heading text-[32px] font-black leading-none tracking-tight">{formatUzs(price)}</span>
                        <span className={cn("text-xs font-semibold", plan.highlighted ? "text-slate-600" : "text-slate-400")}>
                          {plan.unit}
                        </span>
                      </>
                    )}
                  </div>

                  <div className={cn("my-6 h-px w-full", plan.highlighted ? "bg-slate-950/10" : "bg-white/10")} aria-hidden="true" />

                  <ul className="space-y-3 text-[13.5px]">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <span
                          className={cn(
                            "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                            plan.highlighted ? "bg-lime-500/20 text-lime-700" : cn("bg-white/10", style.check)
                          )}
                        >
                          <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                        </span>
                        <span className={plan.highlighted ? "font-medium text-slate-700" : "text-slate-300"}>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={plan.href}
                  onClick={() => {
                    if (plan.id !== "free") {
                      trackClientEvent("payment_initiated", { plan: plan.id, billing, amount: price });
                    }
                  }}
                  className={cn(
                    "mt-8 inline-flex w-full items-center justify-center rounded-full py-3.5 text-sm font-black transition-all duration-200 active:scale-[0.97]",
                    plan.highlighted
                      ? "bg-slate-950 text-white shadow-[0_14px_28px_-14px_rgba(15,23,42,0.7)] hover:bg-lime-400 hover:text-slate-950"
                      : "border border-white/15 bg-white/[0.06] text-white hover:border-lime-300/50 hover:bg-lime-300 hover:text-slate-950"
                  )}
                >
                  {plan.cta}
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
