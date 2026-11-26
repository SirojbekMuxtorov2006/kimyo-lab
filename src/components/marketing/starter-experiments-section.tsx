import { ArrowRight, FlaskConical } from "lucide-react";
import { Link } from "@/i18n/navigation";

const EXPERIMENTS = [
  {
    id: "neutralization",
    title: "Kislota va ishqor neytrallanishi",
    equation: "HCl + NaOH → NaCl + H₂O",
    tag: "Neytrallanish",
    desc: "Fenolftalein ishtirokida pushti rangning yo‘qolishi va pH o‘zgarishini kuzating.",
    accent: "from-rose-500 to-violet-600",
  },
  {
    id: "golden-rain",
    title: "«Oltin yomg‘ir» cho‘kmasi",
    equation: "Pb(NO₃)₂ + 2KI → PbI₂↓ + 2KNO₃",
    tag: "Almashinish",
    desc: "Ikki rangsiz eritmadan yorqin tilla-sariq kristall cho‘kma hosil bo‘lishi.",
    accent: "from-amber-400 to-orange-500",
  },
  {
    id: "gas",
    title: "Vodorod gazini olish",
    equation: "Zn + 2HCl → ZnCl₂ + H₂↑",
    tag: "O‘rin olish",
    desc: "Rux donachalari sirtida shiddatli vodorod pufakchalari ajralib chiqishi.",
    accent: "from-[#2563EB] to-[#20D7F5]",
  },
  {
    id: "reagents",
    title: "Mis(II) gidroksid va parchalanish",
    equation: "CuSO₄ + 2NaOH → Cu(OH)₂↓ → CuO + H₂O",
    tag: "Qizdirish",
    desc: "Havorang cho‘kma olish va uni qizdirib qora mis(II) oksidiga aylantirish.",
    accent: "from-sky-500 to-indigo-600",
  },
];

export function StarterExperimentsSection() {
  return (
    <section id="tajribalar" className="bg-background py-14 sm:py-20">
      <div className="container-page">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#713CF4]/10 px-3 py-1 text-xs font-bold text-[#713CF4] dark:text-violet-300">
              <FlaskConical className="size-3.5" />
              Tayyor Tajribalar
            </span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
              Kimyoni o‘rganishni{" "}
              <span className="bg-gradient-to-r from-[#2563EB] to-[#713CF4] bg-clip-text text-transparent">
                nimadan boshlash mumkin
              </span>
            </h2>
          </div>
          <Link
            href="/virtual-lab"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2563EB] hover:text-[#713CF4]"
          >
            Barcha tajribalar <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {EXPERIMENTS.map((exp) => (
            <Link
              key={exp.id}
              href={`/virtual-lab?scenario=${exp.id}`}
              className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#DCE3F6] bg-card p-5 shadow-[0_14px_38px_-22px_rgba(7,22,56,0.18)] transition-all hover:-translate-y-1 hover:border-[#713CF4]/45 dark:border-border"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className={`inline-flex rounded-lg bg-gradient-to-r ${exp.accent} px-2.5 py-0.5 text-[11px] font-bold text-white`}>
                    {exp.tag}
                  </span>
                  <FlaskConical className="size-4 text-muted-foreground group-hover:text-[#713CF4]" />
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
                Tajribani boshlash <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
