import { ArrowRight, Atom, Bot, Calculator, FlaskConical, Shapes, Sparkles, Trophy } from "lucide-react";
import { Link } from "@/i18n/navigation";

const CARDS = [
  {
    title: "Virtual Laboratoriya",
    desc: "Probirka, kolba va 40+ reaktiv bilan xavfsiz jonli tajribalar — cho‘kma, gaz ajralishi, pH va rang o‘zgarishlari.",
    href: "/virtual-lab",
    icon: FlaskConical,
    gradient: "from-[#2563EB] to-[#20D7F5]",
    badge: "Interaktiv",
    span: "lg:col-span-6",
  },
  {
    title: "118 Element Davriy Jadvali",
    desc: "Bor elektron qavatlari modeli, kategoriyalar filtri va 2 ta elementni yonma-yon solishtirish.",
    href: "/periodic-table",
    icon: Atom,
    gradient: "from-[#713CF4] to-[#2563EB]",
    badge: "IUPAC",
    span: "lg:col-span-6",
  },
  {
    title: "3D Molekula Studiyasi",
    desc: "H₂O, CH₄, benzol, etanol va 22+ molekulani WebGL 3D muhitida 360° aylantirib o‘rganing.",
    href: "/molecules",
    icon: Shapes,
    gradient: "from-[#06B6D4] to-[#2563EB]",
    badge: "WebGL 3D",
    span: "lg:col-span-4",
  },
  {
    title: "AI Kimyo Ustoz & Solver",
    desc: "O‘zbek tilida bosqichma-bosqich masala yechish, OCR daftar tekshiruvi va Sokratik mentor.",
    href: "/ai-tutor",
    icon: Bot,
    gradient: "from-[#713CF4] to-[#EC4899]",
    badge: "AI Powered",
    span: "lg:col-span-4",
  },
  {
    title: "Kalkulyator Pro & DTM/Olimpiada",
    desc: "Tenglama balanslagich, stexiometriya, titrlash simulyatori va vaqtli Milliy Sertifikat testlari.",
    href: "/tools",
    icon: Calculator,
    gradient: "from-[#10B981] to-[#06B6D4]",
    badge: "Pro Vositalar",
    span: "lg:col-span-4",
  },
];

export function PlatformBento() {
  return (
    <section id="imkoniyatlar" className="bg-background py-14 sm:py-20">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#713CF4]/25 bg-[#713CF4]/10 px-3.5 py-1 text-xs font-bold text-[#713CF4] dark:text-violet-300">
            <Sparkles className="size-3.5" />
            Yagona Ekotizim
          </span>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-foreground sm:text-4xl lg:text-[42px]">
            Kimyo darsi uchun{" "}
            <span className="bg-gradient-to-r from-[#2563EB] via-[#713CF4] to-[#20D7F5] bg-clip-text text-transparent">
              hamma narsa
            </span>
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            Laboratoriya, davriy jadval va 3D molekulalar — bir-biriga bog‘langan, o‘zbek tilida va brauzerda.
          </p>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-12">
          {CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                href={card.href}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#DCE3F6] bg-card p-6 shadow-[0_14px_38px_-22px_rgba(7,22,56,0.2)] transition-all duration-300 hover:-translate-y-1 hover:border-[#713CF4]/45 hover:shadow-[0_24px_54px_-22px_rgba(113,60,244,0.32)] dark:border-border ${card.span}`}
              >
                <div className={`pointer-events-none absolute -right-14 -top-14 size-40 rounded-full bg-gradient-to-br ${card.gradient} opacity-15 blur-2xl transition-opacity group-hover:opacity-25`} aria-hidden="true" />
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br ${card.gradient} text-white shadow-md`}>
                      <Icon className="size-6" />
                    </span>
                    <span className="rounded-full border border-border/70 bg-muted/60 px-2.5 py-0.5 text-[11px] font-bold text-muted-foreground">
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-extrabold text-foreground group-hover:text-[#713CF4]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {card.desc}
                  </p>
                </div>
                <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] group-hover:text-[#713CF4]">
                  Ochish <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-6 flex justify-center">
          <Link
            href="/olympiad"
            className="inline-flex items-center gap-2 rounded-full border border-[#DCE3F6] bg-card px-5 py-2.5 text-xs font-bold text-foreground shadow-sm transition-all hover:border-[#713CF4]/45 hover:text-[#713CF4] dark:border-border"
          >
            <Trophy className="size-4 text-amber-500" />
            DTM / BMB, Milliy Sertifikat va Olimpiada Arenasi →
          </Link>
        </div>
      </div>
    </section>
  );
}
