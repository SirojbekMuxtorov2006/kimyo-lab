"use client";

import Image from "next/image";

interface StepItem {
  number: string;
  title: string;
  description: string;
  image?: string;
  formula?: {
    reactants: string;
    products: string;
  };
}

const steps: StepItem[] = [
  {
    number: "1",
    title: "Moddalarni tanlang",
    description: "Kerakli reaktivlarni katalogdan toping.",
    image: "/images/landing/step-bottles.png",
  },
  {
    number: "2",
    title: "Qurilmani yig'ing",
    description: "Tajriba uchun idishlar va jihozlarni qo'shing.",
    image: "/images/landing/step-distillation.png",
  },
  {
    number: "3",
    title: "Sharoitlarni belgilang",
    description: "Reaksiyani tayyorlab, boshlang.",
    image: "/images/landing/step-burner.png",
  },
  {
    number: "4",
    title: "O'zgarishlarni kuzating",
    description: "Tajriba davomida nima bo'lishini kuzating.",
    image: "/images/landing/step-beaker.png",
  },
  {
    number: "5",
    title: "Reaksiyani tahlil qiling",
    description: "Natijani kimyoviy tenglama bilan bog'lang.",
    formula: {
      reactants: "CaCO₃ + 2HCl →",
      products: "CaCl₂ + H₂O + CO₂↑",
    },
  },
  {
    number: "6",
    title: "Natijani saqlang",
    description: "Darsda yoki takrorlash paytida tajribaga qayting.",
    image: "/images/landing/step-report.png",
  },
];

const STEP_ACCENTS = [
  "from-violet-500 to-fuchsia-500",
  "from-blue-500 to-indigo-600",
  "from-cyan-400 to-blue-500",
  "from-emerald-400 to-teal-500",
  "from-amber-400 to-orange-500",
  "from-rose-400 to-pink-500",
];

export function StepProcessSection() {
  return (
    <section id="qanday-ishlaydi" className="aurora-soft py-14 lg:py-24">
      <div className="container-page mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl leading-tight">
            Birinchi moddadan <span className="text-brand-gradient">reaksiyani tushunishgacha</span>
          </h2>
          <p className="mt-3 text-[15px] sm:text-base text-slate-500">
            Reaktivni tanlashdan saqlangan natijagacha oltita tushunarli qadam.
          </p>
        </div>

        {/* 6 Step Cards Grid */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          {steps.map((step, i) => (
            <div
              key={step.number}
              className="group relative flex min-h-[168px] flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_14px_36px_-26px_rgba(37,99,235,0.5)] transition-all duration-500 hover:-translate-y-1 hover:border-violet-200 hover:shadow-[0_24px_50px_-26px_rgba(124,58,237,0.55)]"
            >
              <div className={`pointer-events-none absolute -right-12 -top-12 size-32 rounded-full bg-gradient-to-br ${STEP_ACCENTS[i % STEP_ACCENTS.length]} opacity-10 blur-2xl transition-opacity duration-500 group-hover:opacity-30`} aria-hidden="true" />
              {/* Top row: Number badge & visual */}
              <div className="flex items-start justify-between">
                <span className={`flex size-8 items-center justify-center rounded-xl bg-gradient-to-br ${STEP_ACCENTS[i % STEP_ACCENTS.length]} text-[13px] font-bold text-white shadow-md`}>
                  {step.number}
                </span>

                <div className="h-12 flex items-center justify-end">
                  {step.image ? (
                    <Image
                      src={step.image}
                      alt={step.title}
                      width={52}
                      height={48}
                      className="h-11 w-auto object-contain"
                    />
                  ) : step.formula ? (
                    <div className="text-right font-mono text-[11.5px] font-semibold text-slate-700 leading-tight">
                      <div>{step.formula.reactants}</div>
                      <div>{step.formula.products}</div>
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Bottom text */}
              <div className="mt-4">
                <h3 className="text-base font-bold text-slate-900">
                  {step.title}
                </h3>
                <p className="mt-1 text-xs sm:text-[13px] text-slate-500 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
