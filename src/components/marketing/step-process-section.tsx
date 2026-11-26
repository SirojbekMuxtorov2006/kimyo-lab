import { Beaker, BookCheck, Flame, FlaskConical } from "lucide-react";

const STEPS = [
  {
    num: "01",
    title: "Idish va reaktivni tanlang",
    desc: "Probirka, kolba yoki stakanni stolga qo‘ying va katalogdan kerakli kislota, asos yoki tuzni qo‘shing.",
    icon: FlaskConical,
  },
  {
    num: "02",
    title: "Sharoit yarating",
    desc: "Aralashtiring, spirt lampasida qizdiring yoki fenolftalein indikatorini tomizing.",
    icon: Flame,
  },
  {
    num: "03",
    title: "Hodisani jonli kuzating",
    desc: "Cho‘kma tushishi, gaz pufakchalari, rang o‘zgarishi va pH ko‘rsatkichini real vaqtda ko‘ring.",
    icon: Beaker,
  },
  {
    num: "04",
    title: "Tenglama va izohni tushuning",
    desc: "Balanslangan kimyoviy tenglama, reaksiya turi va ilmiy mexanizm avtomatik chiqariladi.",
    icon: BookCheck,
  },
];

export function StepProcessSection() {
  return (
    <section id="qanday-ishlaydi" className="bg-background py-14 sm:py-20">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-[#20D7F5]/30 bg-[#20D7F5]/10 px-3.5 py-1 text-xs font-bold text-cyan-700 dark:text-[#20D7F5]">
            4 Oddiy Bosqich
          </span>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
            Birinchi moddadan{" "}
            <span className="bg-gradient-to-r from-[#2563EB] to-[#713CF4] bg-clip-text text-transparent">
              reaksiyani tushunishgacha
            </span>
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="relative rounded-3xl border border-[#DCE3F6] bg-card p-6 shadow-[0_14px_38px_-22px_rgba(7,22,56,0.18)] transition-all hover:-translate-y-1 hover:border-[#713CF4]/45 dark:border-border"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#071638] to-[#713CF4] text-[#20D7F5] shadow-md">
                    <Icon className="size-5" />
                  </span>
                  <span className="font-mono text-2xl font-black text-[#713CF4]/25">{step.num}</span>
                </div>
                <h3 className="mt-5 text-base font-extrabold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
