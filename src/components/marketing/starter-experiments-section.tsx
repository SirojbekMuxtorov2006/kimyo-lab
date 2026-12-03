import { useTranslations } from "next-intl";
import { ArrowRight, FlaskConical } from "lucide-react";
import { Link } from "@/i18n/navigation";

export function StarterExperimentsSection() {
  const t = useTranslations("HomeV2.experiments");

  const experiments = [
    {
      id: "neutralization",
      title: t("e1Title"),
      equation: "HCl + NaOH → NaCl + H₂O",
      tag: t("e1Tag"),
      desc: t("e1Desc"),
      accent: "from-rose-500 to-violet-600",
    },
    {
      id: "golden-rain",
      title: t("e2Title"),
      equation: "Pb(NO₃)₂ + 2KI → PbI₂↓ + 2KNO₃",
      tag: t("e2Tag"),
      desc: t("e2Desc"),
      accent: "from-amber-400 to-orange-500",
    },
    {
      id: "hydrogen",
      title: t("e3Title"),
      equation: "Zn + 2HCl → ZnCl₂ + H₂↑",
      tag: t("e3Tag"),
      desc: t("e3Desc"),
      accent: "from-[#2563EB] to-[#20D7F5]",
    },
    {
      id: "heating",
      title: t("e4Title"),
      equation: "CuSO₄ + 2NaOH → Cu(OH)₂↓ → CuO + H₂O",
      tag: t("e4Tag"),
      desc: t("e4Desc"),
      accent: "from-sky-500 to-indigo-600",
    },
  ];

  return (
    <section id="tajribalar" className="bg-background py-14 sm:py-20">
      <div className="container-page">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#713CF4]/10 px-3 py-1 text-xs font-bold text-[#713CF4] dark:text-violet-300">
              <FlaskConical className="size-3.5" aria-hidden="true" />
              {t("eyebrow")}
            </span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
              {t("titleStart")}{" "}
              <span className="bg-gradient-to-r from-[#2563EB] to-[#713CF4] bg-clip-text text-transparent">
                {t("titleHighlight")}
              </span>
            </h2>
          </div>
          <Link
            href="/virtual-lab"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2563EB] hover:text-[#713CF4]"
          >
            {t("viewAll")} <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {experiments.map((exp) => (
            <Link
              key={exp.id}
              href={`/virtual-lab?exp=${exp.id}`}
              className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#DCE3F6] bg-card p-5 shadow-[0_14px_38px_-22px_rgba(7,22,56,0.18)] transition-all hover:-translate-y-1 hover:border-[#713CF4]/45 dark:border-border"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className={`inline-flex rounded-lg bg-gradient-to-r ${exp.accent} px-2.5 py-0.5 text-[11px] font-bold text-white`}>
                    {exp.tag}
                  </span>
                  <FlaskConical className="size-4 text-muted-foreground group-hover:text-[#713CF4]" aria-hidden="true" />
                </div>
                <div className="mt-3.5 rounded-xl bg-muted/60 px-3 py-2 font-mono text-xs font-bold text-foreground">
                  {exp.equation}
                </div>
                <h3 className="mt-3.5 text-base font-extrabold text-foreground group-hover:text-[#713CF4]">
                  {exp.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{exp.desc}</p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#2563EB] group-hover:text-[#713CF4]">
                {t("startExp")} <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
