import { Award, Building2, GraduationCap, Microscope } from "lucide-react";

const STAGES = [
  {
    grade: "7–9-sinflar",
    title: "Maktab kimyo asoslari",
    desc: "Davriy jadval, valentlik, asosiy anorganik sinflar va darslikdagi barcha laboratoriya ishlari.",
    icon: GraduationCap,
    accent: "from-[#2563EB] to-[#20D7F5]",
  },
  {
    grade: "10–11-sinf & Abituriyent",
    title: "DTM / BMB va Milliy Sertifikat",
    desc: "Organik kimyo, stexiometriya, elektroliz, vaqtli mock testlar va AI xatolar tahlili.",
    icon: Award,
    accent: "from-[#713CF4] to-[#EC4899]",
  },
  {
    grade: "Litsey & Olimpiada",
    title: "Chuqurlashtirilgan tayyorgarlik",
    desc: "Termodinamika, kinetika, analitik titrlash va Respublika/IChO darajasidagi masalalar.",
    icon: Microscope,
    accent: "from-[#10B981] to-[#06B6D4]",
  },
  {
    grade: "Universitet & Maktablar",
    title: "O‘qituvchi LMS & Muassasa",
    desc: "Sinflar boshqaruvi, o‘quvchilar progress monitoringi va 3D molekula namoyishlari.",
    icon: Building2,
    accent: "from-amber-500 to-orange-500",
  },
];

export function UzbekistanSection() {
  return (
    <section className="bg-background py-14 sm:py-20">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#2563EB]/25 bg-[#2563EB]/10 px-3.5 py-1 text-xs font-bold text-[#2563EB] dark:text-sky-300">
            🇺🇿 O‘zbekiston ta’lim dasturiga mos
          </span>
          <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight text-foreground sm:text-4xl">
            Maktabdan oliygohgacha —{" "}
            <span className="bg-gradient-to-r from-[#2563EB] via-[#713CF4] to-[#20D7F5] bg-clip-text text-transparent">
              barcha o‘quvchilar uchun yagona platforma
            </span>
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STAGES.map((stage) => {
            const Icon = stage.icon;
            return (
              <div
                key={stage.grade}
                className="group relative overflow-hidden rounded-3xl border border-[#DCE3F6] bg-card p-6 shadow-[0_14px_38px_-22px_rgba(7,22,56,0.18)] transition-all hover:-translate-y-1 hover:border-[#713CF4]/45 dark:border-border"
              >
                <div className={`pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${stage.accent}`} aria-hidden="true" />
                <span className={`flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br ${stage.accent} text-white shadow-md`}>
                  <Icon className="size-6" />
                </span>
                <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[#713CF4] dark:text-violet-300">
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
