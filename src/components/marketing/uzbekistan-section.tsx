import { BookOpenCheck, GraduationCap, Languages, Laptop, MonitorPlay, School, Wallet } from "lucide-react";
import { Reveal } from "@/components/shared/reveal";
import { TiltCard } from "@/components/shared/tilt-card";

const institutions = [
  {
    icon: School,
    title: "Umumta’lim maktablari",
    description:
      "Kimyo kabinetida reaktiv yoki jihoz yetishmasa ham, darsni tajriba bilan o‘ting: o‘qituvchi interaktiv doskada ko‘rsatadi, o‘quvchilar uyda takrorlaydi.",
    accent: "from-sky-500 to-blue-600",
  },
  {
    icon: BookOpenCheck,
    title: "Akademik litseylar va texnikumlar",
    description:
      "Sifat reaksiyalari, neytrallanish va qizdirish tajribalari — imtihon va olimpiadaga tayyorlanishda xavfsiz takrorlash uchun.",
    accent: "from-teal-400 to-emerald-600",
  },
  {
    icon: GraduationCap,
    title: "Universitetlar",
    description:
      "Real laboratoriya mashg‘ulotidan oldin talabalar tartibni virtual bajarib chiqadi — reaktivlar tejaladi, xatolar kamayadi.",
    accent: "from-indigo-500 to-violet-600",
  },
];

const facts = [
  { icon: Languages, title: "O‘zbek, rus, ingliz", text: "Interfeys va izohlar uch tilda" },
  { icon: MonitorPlay, title: "Doska va proyektor", text: "Sinfdagi katta ekranda namoyish rejimi" },
  { icon: Laptop, title: "O‘rnatish shart emas", text: "Maktab kompyuterida brauzer orqali ochiladi" },
  { icon: Wallet, title: "Narxlar so‘mda", text: "O‘quvchi, o‘qituvchi va maktab tariflari" },
];

export function UzbekistanSection() {
  return (
    <section
      id="ozbekiston"
      className="relative scroll-mt-20 overflow-hidden bg-gradient-to-b from-white via-[#f6f3ff] to-[#eefbff] py-16 lg:py-24"
    >
      {/* Flag-inspired accent stripes: blue, white, green */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex h-1" aria-hidden="true">
        <span className="flex-1 bg-[#0099b5]" />
        <span className="flex-1 bg-white" />
        <span className="flex-1 bg-[#1eb53a]" />
      </div>

      <div className="container-page mx-auto max-w-7xl">
        <Reveal>
          <p className="text-[13px] font-semibold text-brand">O‘zbekiston ta’limi uchun</p>
          <h2 className="mt-2 max-w-3xl text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            Maktabdan universitetgacha — <span className="text-brand-gradient">bitta virtual laboratoriya</span>
          </h2>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-600 sm:text-base">
            Molarya O‘zbekiston ta’lim muassasalari sharoitini hisobga olib yaratilmoqda: o‘zbek tilida,
            maktab kimyo kursi mavzulari asosida va oddiy maktab kompyuterida ishlaydigan qilib.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-5 md:grid-cols-3" style={{ perspective: 1200 }}>
          {institutions.map(({ icon: Icon, title, description, accent }, i) => (
            <Reveal key={title} delay={i * 0.08}>
              <TiltCard className="h-full rounded-3xl">
                <div className="relative h-full overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-7 shadow-[0_18px_40px_-24px_rgba(21,94,239,0.35)]">
                  <div
                    className={`absolute -right-10 -top-10 size-36 rounded-full bg-gradient-to-br ${accent} opacity-15 blur-xl`}
                    aria-hidden="true"
                  />
                  <div
                    className={`flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br ${accent} text-white shadow-lg`}
                    style={{ transform: "translateZ(40px)" }}
                  >
                    <Icon className="size-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-[18px] font-bold text-slate-900">{title}</h3>
                  <p className="mt-2.5 text-[14.5px] leading-relaxed text-slate-600">{description}</p>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1}>
          <ul className="mt-8 grid gap-3 rounded-3xl border border-slate-200/80 bg-white/70 p-4 backdrop-blur sm:grid-cols-2 lg:grid-cols-4 lg:p-5">
            {facts.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-3 rounded-2xl p-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-cyan-100 text-violet-700">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-[14.5px] font-bold text-slate-900">{title}</span>
                  <span className="block text-[13px] text-slate-500">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
