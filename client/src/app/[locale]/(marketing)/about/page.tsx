import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { EyeIcon, GlobeIcon, HeartHandshakeIcon, SparklesIcon } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { IconBadge, type IconTone } from "@/components/shared/icon-badge";
import { Reveal } from "@/components/shared/reveal";
import { Badge } from "@/components/ui/badge";
import { CtaSection } from "@/components/marketing/cta-section";
import { getPageMetadata } from "@/lib/metadata";

export async function generateMetadata() {
  return getPageMetadata("about", "about");
}

const VALUE_LOOKS: Record<string, { icon: typeof EyeIcon; tone: IconTone; wash: string }> = {
  clarity: { icon: EyeIcon, tone: "blue", wash: "from-blue-500/10" },
  safety: { icon: HeartHandshakeIcon, tone: "pink", wash: "from-rose-500/10" },
  access: { icon: GlobeIcon, tone: "teal", wash: "from-teal-500/10" },
};

export default async function AboutPage() {
  const t = await getTranslations("Pages.about");
  const tAbout = await getTranslations("About");

  const values = ["clarity", "safety", "access"] as const;

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
        icon={SparklesIcon}
      />

      <div className="container-page space-y-16 py-16">
        <Reveal>
          <section className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="space-y-4">
              <span className="eyebrow w-fit rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px]">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                {tAbout("missionEyebrow")}
              </span>
              <h2 className="text-balance text-[26px] font-black leading-tight sm:text-[34px]">
                {tAbout("missionTitle")}
              </h2>
              <p className="text-[15px] leading-relaxed text-muted-foreground">
                {tAbout("missionText")}
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {["UZ", "RU", "EN"].map((langLabel) => (
                  <Badge key={langLabel} variant="secondary">
                    {langLabel}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="pointer-events-none absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-br from-lime-400/25 via-sky-400/15 to-violet-500/20 blur-2xl" aria-hidden="true" />
              <div className="relative overflow-hidden rounded-[28px] border border-border/70 bg-navy shadow-[0_30px_70px_-30px_rgba(15,23,42,0.55)]">
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src="/images/landing/scientist-uz.jpg"
                    alt={tAbout("missionTitle")}
                    width={1376}
                    height={768}
                    className="h-full w-full object-cover"
                    sizes="(min-width: 1024px) 46vw, 100vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080d1a] via-[#080d1a]/35 to-transparent" aria-hidden="true" />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
                  <p className="font-display text-lg font-extrabold leading-snug sm:text-xl">
                    {tAbout("approachTitle")}
                  </p>
                  <p className="mt-1.5 line-clamp-3 text-[13px] leading-relaxed text-slate-200/90">
                    {tAbout("approachText")}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </Reveal>

        <Reveal delay={0.08}>
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((key) => {
              const look = VALUE_LOOKS[key];
              return (
                <Reveal key={key}>
                  <div className={`card-hover group relative h-full overflow-hidden rounded-[24px] border border-border/70 bg-card p-6 shadow-card`}>
                    <span className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${look.wash} to-transparent`} aria-hidden="true" />
                    <span className="relative inline-flex">
                      <IconBadge icon={look.icon} tone={look.tone} className="!size-12" />
                    </span>
                    <p className="relative mt-4 font-display text-[17px] font-bold text-foreground">
                      {tAbout(`values.${key}.title`)}
                    </p>
                    <p className="relative mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
                      {tAbout(`values.${key}.description`)}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </section>
        </Reveal>

        <Reveal delay={0.1}>
          <section className="relative overflow-hidden rounded-[28px] border border-border/70 bg-card shadow-card">
            <div className="grid items-center gap-0 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="space-y-3 p-7 sm:p-10">
                <span className="eyebrow w-fit rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px]">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                  {tAbout("approachEyebrow")}
                </span>
                <h2 id="approach-heading" className="text-balance text-[24px] font-black leading-tight sm:text-[30px]">
                  {tAbout("approachTitle")}
                </h2>
                <p className="text-[15px] leading-relaxed text-muted-foreground">
                  {tAbout("approachText")}
                </p>
              </div>
              <div className="relative h-56 w-full lg:h-full lg:min-h-[19rem]">
                <Image
                  src="/images/pilot/uz-classroom-wide.jpg"
                  alt={tAbout("approachTitle")}
                  width={1376}
                  height={768}
                  className="absolute inset-0 h-full w-full object-cover"
                  sizes="(min-width: 1024px) 42vw, 100vw"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-card via-transparent to-transparent hidden lg:block" aria-hidden="true" />
              </div>
            </div>
          </section>
        </Reveal>
      </div>

      <CtaSection />
    </>
  );
}
