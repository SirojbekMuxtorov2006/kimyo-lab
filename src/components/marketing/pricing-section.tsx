"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Check, Crown, Sparkles } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { trackClientEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type Billing = "monthly" | "yearly";

function formatUzs(amount: number): string {
  return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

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
      href: "/register?plan=student_pro",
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
      href: "/register?plan=teacher_pro",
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
    <section id="narxlar" className="bg-background py-14 sm:py-20">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#713CF4]/10 px-3.5 py-1 text-xs font-bold text-[#713CF4] dark:text-violet-300">
            <Sparkles className="size-3.5" aria-hidden="true" />
            {t("eyebrow")}
          </span>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
            {t("titleStart")}{" "}
            <span className="bg-gradient-to-r from-[#2563EB] to-[#713CF4] bg-clip-text text-transparent">
              {t("titleHighlight")}
            </span>
          </h2>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            {t("subtitle")}
          </p>

          <div className="mt-6 inline-flex items-center gap-1 rounded-full border border-[#DCE3F6] bg-card p-1 shadow-sm dark:border-border">
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-bold transition-all",
                billing === "monthly" ? "bg-gradient-to-r from-[#4F46E5] to-[#713CF4] text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {t("monthly")}
            </button>
            <button
              type="button"
              onClick={() => setBilling("yearly")}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-bold transition-all",
                billing === "yearly" ? "bg-gradient-to-r from-[#4F46E5] to-[#713CF4] text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {t("yearly")}
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan) => {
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
                  "relative flex flex-col justify-between rounded-3xl border p-6 transition-all duration-300 hover:-translate-y-1",
                  plan.highlighted
                    ? "border-[#713CF4]/60 bg-gradient-to-b from-[#071638] via-[#0E1E52] to-[#1E1B5E] text-white shadow-[0_24px_60px_-20px_rgba(113,60,244,0.65)]"
                    : "border-[#DCE3F6] bg-card text-foreground shadow-[0_14px_38px_-22px_rgba(7,22,56,0.18)] dark:border-border"
                )}
              >
                {plan.highlighted && (
                  <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-gradient-to-r from-[#20D7F5] to-[#713CF4] px-3 py-0.5 text-[11px] font-bold text-white shadow-md">
                    <Crown className="size-3" aria-hidden="true" /> {t("popular")}
                  </span>
                )}

                <div>
                  <p className={cn("text-xs font-bold uppercase tracking-wider", plan.highlighted ? "text-[#20D7F5]" : "text-[#713CF4] dark:text-violet-300")}>
                    {plan.audience}
                  </p>
                  <h3 className="mt-1 text-xl font-black">{plan.name}</h3>

                  <div className="mt-4 flex items-baseline gap-1.5">
                    {price === null ? (
                      <span className="text-2xl font-black">{t("customPrice")}</span>
                    ) : price === 0 ? (
                      <span className="text-3xl font-black">{t("freePrice")}</span>
                    ) : (
                      <>
                        <span className="text-3xl font-black">{formatUzs(price)}</span>
                        <span className={cn("text-xs font-medium", plan.highlighted ? "text-slate-300" : "text-muted-foreground")}>
                          {plan.unit}
                        </span>
                      </>
                    )}
                  </div>

                  <ul className="mt-6 space-y-2.5 text-sm">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className={cn("mt-0.5 size-4 shrink-0", plan.highlighted ? "text-[#20D7F5]" : "text-emerald-500")} aria-hidden="true" />
                        <span className={plan.highlighted ? "text-slate-200" : "text-muted-foreground"}>{feat}</span>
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
                    "mt-7 inline-flex w-full items-center justify-center rounded-xl py-3 text-sm font-bold transition-all active:scale-95",
                    plan.highlighted
                      ? "bg-gradient-to-r from-[#4F46E5] via-[#713CF4] to-[#20D7F5] text-white shadow-lg hover:brightness-110"
                      : "border border-[#DCE3F6] bg-muted/60 text-foreground hover:border-[#713CF4]/50 hover:bg-[#713CF4] hover:text-white dark:border-border"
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
