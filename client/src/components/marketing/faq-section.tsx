"use client";

import { useTranslations } from "next-intl";
import { ArrowRightIcon, HelpCircleIcon, LifeBuoyIcon, MessageCircleIcon } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Link } from "@/i18n/navigation";

const faqKeys = ["what", "safe", "languages", "school", "ai", "free", "devices", "data"] as const;
const FAQ_TONES = [
  "bg-sky-500/10 text-sky-600 dark:text-sky-300",
  "bg-violet-500/10 text-violet-600 dark:text-violet-300",
  "bg-rose-500/10 text-rose-600 dark:text-rose-300",
  "bg-amber-500/10 text-amber-600 dark:text-amber-300",
  "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
  "bg-lime-500/10 text-lime-700 dark:text-lime-300",
  "bg-teal-500/10 text-teal-600 dark:text-teal-300",
  "bg-indigo-500/10 text-indigo-600 dark:text-indigo-300",
];

export function FaqSection({ align = "center" }: { align?: "left" | "center" }) {
  const t = useTranslations("Faq");

  return (
    <section className="relative overflow-hidden bg-background py-16 sm:py-24" id="faq">
      <div className="pointer-events-none absolute -right-24 top-10 size-72 rounded-full bg-lime-400/10 blur-3xl" aria-hidden="true" />
      <div className="container-page relative">
        <div className={align === "center" ? "grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-start lg:gap-14" : "space-y-8"}>
          <div className="lg:sticky lg:top-24">
            <span className="eyebrow rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px]">
              <HelpCircleIcon className="size-3.5" aria-hidden="true" />
              {t("eyebrow")}
            </span>
            <h2 className="mt-4 text-balance text-3xl font-black leading-[1.1] text-foreground sm:text-4xl">
              {t("title")}
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted-foreground">
              {t("description")}
            </p>

            <div className="relative mt-7 overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(140deg,#0b1220_0%,#152136_55%,#1e3a5f_100%)] p-6 text-white shadow-[0_24px_54px_-28px_rgba(15,23,42,0.7)]">
              <div className="pointer-events-none absolute -right-10 -top-12 size-40 rounded-full bg-lime-400/25 blur-3xl" aria-hidden="true" />
              <div className="relative">
                <span className="grid size-11 place-items-center rounded-2xl bg-lime-300 text-slate-950 shadow-[0_10px_22px_-10px_rgba(163,230,53,0.8)]">
                  <LifeBuoyIcon className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-4 text-base font-extrabold leading-snug">{t("cta")}</p>
                <Link
                  href="/contact"
                  className="group mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-black text-slate-950 transition-all duration-200 hover:-translate-y-0.5 hover:bg-lime-300"
                >
                  <MessageCircleIcon className="size-4" aria-hidden="true" />
                  {t("eyebrow")}
                  <ArrowRightIcon className="nudge size-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          <Accordion
            type="single"
            collapsible
            defaultValue="item-0"
            className="space-y-3"
          >
            {faqKeys.map((key, index) => (
              <AccordionItem key={key} value={`item-${index}`} className="rounded-[22px] border-border bg-card shadow-[0_10px_30px_-24px_rgba(15,23,42,0.35)]">
                <AccordionTrigger className="items-center gap-3 p-4 text-left sm:p-5">
                  <span className={`grid size-9 shrink-0 place-items-center rounded-xl font-mono text-xs font-black ${FAQ_TONES[index]}`}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1 text-[15px] font-bold leading-snug text-foreground">
                    {t(`questions.${key}.question`)}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pl-16 pr-5 sm:pl-[4.25rem]">
                  <p className="text-[14px] leading-relaxed text-muted-foreground">
                    {t(`questions.${key}.answer`)}
                  </p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
