import Image from "next/image";
import { useTranslations } from "next-intl";
import { Building2Icon, ChartNoAxesColumnIcon, PiggyBankIcon, SaveIcon, ArrowRightIcon, SparklesIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { IconBadge, type IconTone } from "@/components/shared/icon-badge";

const benefits = [
  { key: "safety", icon: PiggyBankIcon, tone: "blue" as IconTone },
  { key: "budget", icon: SaveIcon, tone: "teal" as IconTone },
  { key: "deploy", icon: Building2Icon, tone: "violet" as IconTone },
  { key: "analytics", icon: ChartNoAxesColumnIcon, tone: "orange" as IconTone },
] as const;

export function SchoolsSection({ align = "center" }: { align?: "left" | "center" }) {
  const t = useTranslations("Schools");
  const tActions = useTranslations("Actions");

  return (
    <section className="section-padding bg-surface-raised/60" id="schools">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow={t("eyebrow")}
            title={t("title")}
            description={t("description")}
            align={align}
          />
        </Reveal>

        <Reveal delay={0.05} className="mt-10 lg:mt-14">
          <div className="relative overflow-hidden rounded-[28px] border border-border/70 bg-card shadow-float">
            <div className="relative aspect-[16/7] w-full">
              <Image
                src="/images/pilot/uz-classroom-wide.jpg"
                alt={t("title")}
                width={1376}
                height={768}
                className="h-full w-full object-cover"
                sizes="(min-width: 1280px) 1150px, 100vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080d1a]/85 via-[#080d1a]/20 to-transparent" aria-hidden="true" />
            </div>
            <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-3 p-5 text-white sm:p-7">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] backdrop-blur-md">
                <SparklesIcon className="size-3.5 text-lime-300" aria-hidden="true" />
                {t("eyebrow")}
              </p>
              <p className="max-w-lg text-sm font-semibold leading-snug text-slate-100 sm:text-base">
                {t("benefits.deploy.description")}
              </p>
            </div>
          </div>
        </Reveal>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <Reveal key={benefit.key} delay={index * 0.06}>
                <div className="card-hover group flex h-full items-start gap-4 rounded-[24px] border border-border/70 bg-card p-6 shadow-card">
                  <IconBadge icon={Icon} tone={benefit.tone} className="!size-12" />
                  <div className="space-y-1.5">
                    <h3 className="font-display text-[16px] font-bold text-foreground">
                      {t(`benefits.${benefit.key}.title`)}
                    </h3>
                    <p className="text-[13.5px] leading-relaxed text-muted-foreground">
                      {t(`benefits.${benefit.key}.description`)}
                    </p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
        <Reveal delay={0.1} className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <Button variant="accentGradient" asChild>
            <Link href="/for-schools">
              {tActions("contactSales")}
              <ArrowRightIcon className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
