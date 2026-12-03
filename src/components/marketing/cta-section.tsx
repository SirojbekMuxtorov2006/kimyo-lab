import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "@/i18n/navigation";

export function CtaSection() {
  const t = useTranslations("HomeV2.cta");

  return (
    <section className="bg-background px-4 py-14 sm:px-6 lg:py-20">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#071638] via-[#0B1F4D] to-[#1E1B5E] px-6 py-14 text-white shadow-[0_40px_80px_-40px_rgba(113,60,244,0.65)] sm:px-12 lg:py-20">
        <div className="pointer-events-none absolute inset-0 bg-grid-dark" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-16 -top-16 size-72 rounded-full border border-white/10" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-4 -top-4 size-48 animate-orbit rounded-full border border-dashed border-white/15" aria-hidden="true" />

        <div className="relative flex items-center justify-between gap-10">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[12.5px] font-semibold text-cyan-200 backdrop-blur">
              <Sparkles className="size-3.5" aria-hidden="true" />
              {t("eyebrow")}
            </span>
            <h2 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-[48px]">
              {t("titleStart")}{" "}
              <span className="bg-gradient-to-r from-fuchsia-300 via-cyan-200 to-cyan-300 bg-clip-text text-transparent">
                {t("titleHighlight")}
              </span>
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-slate-300 sm:text-[17px]">
              {t("description")}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/virtual-lab"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-violet-700 shadow-[0_10px_30px_-10px_rgba(255,255,255,0.6)] transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
              >
                {t("primaryCta")}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/#texnologiya"
                className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/15 active:scale-[0.98]"
              >
                {t("secondaryCta")}
              </Link>
            </div>
          </div>
          <div className="relative hidden shrink-0 md:block">
            <div className="absolute inset-0 rounded-full bg-cyan-400/30 blur-3xl" aria-hidden="true" />
            <div className="relative animate-float rounded-[2rem] bg-white p-5 shadow-[0_30px_60px_-20px_rgba(6,182,212,0.6)] ring-1 ring-white/40 lg:p-6">
              <Image
                src="/images/brand/kimyolab-icon.png"
                alt=""
                width={200}
                height={200}
                className="h-auto w-32 lg:w-40"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
