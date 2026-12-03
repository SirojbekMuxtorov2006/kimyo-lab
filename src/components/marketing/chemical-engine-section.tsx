import { useTranslations } from "next-intl";
import { Atom, Cpu, FlaskConical, Gauge, Sparkles } from "lucide-react";
import { Link } from "@/i18n/navigation";

export function ChemicalEngineSection() {
  const t = useTranslations("HomeV2.engine");

  const engineLayers = [
    { title: t("l1Title"), desc: t("l1Desc"), icon: Cpu },
    { title: t("l2Title"), desc: t("l2Desc"), icon: FlaskConical },
    { title: t("l3Title"), desc: t("l3Desc"), icon: Gauge },
    { title: t("l4Title"), desc: t("l4Desc"), icon: Atom },
  ];

  return (
    <section id="texnologiya" className="bg-background py-14 sm:py-20">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#071638] via-[#091A40] to-[#1A1652] p-6 text-white shadow-[0_30px_80px_-30px_rgba(7,22,56,0.75)] sm:p-10 lg:p-14">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#713CF4]/30 blur-[120px]" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-[#20D7F5]/20 blur-[110px]" aria-hidden="true" />

          <div className="relative grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#20D7F5]/35 bg-[#20D7F5]/10 px-3.5 py-1 text-xs font-bold text-[#20D7F5]">
                <Sparkles className="size-3.5" aria-hidden="true" />
                {t("eyebrow")}
              </span>
              <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl">
                KimyoLab{" "}
                <span className="bg-gradient-to-r from-[#20D7F5] via-[#60A5FA] to-[#A855F7] bg-clip-text text-transparent">
                  Chemical Engine
                </span>
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-300">
                {t("description")}
              </p>

              <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 font-mono text-xs text-cyan-200 backdrop-blur">
                <p className="text-slate-400">{t("codeComment")}</p>
                <p className="mt-1.5">Input: [CuSO₄(aq), NaOH(aq)] + Δ(t°)</p>
                <p className="text-[#20D7F5]">{t("codeOutput")}</p>
              </div>

              <div className="mt-6">
                <Link
                  href="/reactions"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#713CF4] px-5 py-3 text-sm font-bold text-white shadow-[0_10px_28px_-8px_rgba(113,60,244,0.85)] transition-all hover:brightness-110"
                >
                  {t("cta")}
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {engineLayers.map((layer) => {
                const Icon = layer.icon;
                return (
                  <div
                    key={layer.title}
                    className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-md transition-all hover:border-[#20D7F5]/40 hover:bg-white/[0.08]"
                  >
                    <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#713CF4] text-[#20D7F5]">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 text-base font-extrabold text-white">{layer.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{layer.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
