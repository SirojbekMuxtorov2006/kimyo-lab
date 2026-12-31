import { useTranslations } from "next-intl";
import { Award, Building2, GraduationCap, Microscope } from "lucide-react";

export function UzbekistanSection() {
  const t = useTranslations("HomeV2.uzbekistan");

  const stages = [
    { grade: t("s1Grade"), title: t("s1Title"), desc: t("s1Desc"), icon: GraduationCap, accent: "from-sky-500 to-blue-600" },
    { grade: t("s2Grade"), title: t("s2Title"), desc: t("s2Desc"), icon: Award, accent: "from-sky-500 to-sky-600" },
    { grade: t("s3Grade"), title: t("s3Title"), desc: t("s3Desc"), icon: Microscope, accent: "from-teal-400 to-cyan-600" },
    { grade: t("s4Grade"), title: t("s4Title"), desc: t("s4Desc"), icon: Building2, accent: "from-amber-500 to-orange-600" },
  ];

  return (
    <section className="bg-background py-14 sm:py-20">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#8bc540]/25 bg-[#8bc540]/10 px-3.5 py-1 text-xs font-bold text-[#8bc540] dark:text-blue-300">
            🇺🇿 {t("eyebrow")}
          </span>
          <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight text-foreground sm:text-4xl">
            {t("titleStart")}{" "}
            <span className="bg-gradient-to-r from-[#8bc540] via-[#8bc540] to-[#b0d97a] bg-clip-text text-transparent">
              {t("titleHighlight")}
            </span>
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stages.map((stage) => {
            const Icon = stage.icon;
            return (
              <div
                key={stage.grade}
                className="group relative overflow-hidden rounded-3xl border border-[#d2d2e9] bg-card p-6 shadow-[0_14px_38px_-22px_rgba(15,23,42,0.18)] transition-all hover:-translate-y-1 hover:border-[#8bc540]/45 dark:border-border"
              >
                <div className={`pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${stage.accent}`} aria-hidden="true" />
                <span className={`flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br ${stage.accent} text-white shadow-md`}>
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[#8bc540] dark:text-blue-300">
                  {stage.grade}
                </p>
                <h3 className="mt-1 text-lg font-extrabold text-foreground">{stage.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{stage.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
