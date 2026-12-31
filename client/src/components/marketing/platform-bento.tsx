import { useTranslations } from "next-intl";
import { ArrowRight, Atom, Bot, Calculator, FlaskConical, Shapes, Sparkles, Trophy } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { IconBadge } from "@/components/shared/icon-badge";

export function PlatformBento() {
  const t = useTranslations("HomeV2.bento");

  const cards = [
    {
      tone: "lime" as const,
      title: t("c1Title"),
      desc: t("c1Desc"),
      href: "/virtual-lab",
      icon: FlaskConical,
      gradient: "from-blue-500 to-green-600",
      badge: t("c1Badge"),
      span: "lg:col-span-6",
    },
    {
      tone: "blue" as const,
      title: t("c2Title"),
      desc: t("c2Desc"),
      href: "/periodic-table",
      icon: Atom,
      gradient: "from-sky-500 to-blue-600",
      badge: t("c2Badge"),
      span: "lg:col-span-6",
    },
    {
      tone: "violet" as const,
      title: t("c3Title"),
      desc: t("c3Desc"),
      href: "/molecules",
      icon: Shapes,
      gradient: "from-sky-500 to-sky-600",
      badge: t("c3Badge"),
      span: "lg:col-span-4",
    },
    {
      tone: "orange" as const,
      title: t("c4Title"),
      desc: t("c4Desc"),
      href: "/ai-tutor",
      icon: Bot,
      gradient: "from-amber-500 to-orange-600",
      badge: t("c4Badge"),
      span: "lg:col-span-4",
    },
    {
      tone: "pink" as const,
      title: t("c5Title"),
      desc: t("c5Desc"),
      href: "/library",
      icon: Calculator,
      gradient: "from-pink-500 to-rose-600",
      badge: t("c5Badge"),
      span: "lg:col-span-4",
    },
  ];

  return (
    <section id="imkoniyatlar" className="bg-background py-14 sm:py-20">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/8 px-3.5 py-1 text-xs font-semibold text-primary">
            <Sparkles className="size-3.5" aria-hidden="true" />
            {t("eyebrow")}
          </span>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-foreground sm:text-4xl lg:text-[42px]">
            {t("titleStart")}{" "}
            <span className="bg-gradient-to-r from-[#8bc540] to-[#b0d97a] bg-clip-text text-transparent dark:from-[#b0d97a] dark:to-[#b0d97a]">
              {t("titleHighlight")}
            </span>
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            {t("subtitle")}
          </p>
        </div>

        <div className="mt-16 grid gap-x-5 gap-y-14 lg:grid-cols-12">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className={`group relative flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-[0_8px_24px_-16px_rgba(15,23,42,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_16px_36px_-18px_rgba(139,197,64,0.2)] ${card.span}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <IconBadge icon={Icon} tone={card.tone} />
                    <span className="rounded-full border border-border/70 bg-muted/60 px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-bold text-foreground group-hover:text-primary">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {card.desc}
                  </p>
                </div>
                <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                  {t("open")} <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-6 flex justify-center">
          <Link
            href="/olympiad"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-5 py-2.5 text-xs font-semibold text-foreground shadow-sm transition-all hover:border-primary/40 hover:text-primary"
          >
            <Trophy className="size-4 text-amber-500" aria-hidden="true" />
            {t("arenaCta")}
          </Link>
        </div>
      </div>
    </section>
  );
}
