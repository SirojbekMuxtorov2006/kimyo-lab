import Image from "next/image";
import { ArrowRight, Check, FlaskConical, PlayCircle, Sparkles } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { reactions, scenarios, substances } from "@/lib/lab/chemistry";

const stats = [
  { value: String(reactions.length), label: "kimyoviy reaksiya" },
  { value: String(Object.keys(substances).length), label: "modda va reaktiv" },
  { value: String(scenarios.length), label: "yo‘riqnomali tajriba" },
  { value: "3", label: "til: o‘zbek, rus, ingliz" },
];

const perks = ["O‘rnatish shart emas", "Maktab dasturi asosida", "Bepul boshlash"];

export function HeroShowcase() {
  return (
    <section className="relative overflow-hidden bg-[#fbfaff] pb-20 pt-14 sm:pt-20 lg:pb-28">
      {/* Background: soft colour fields, grid and orbit rings */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(60rem_34rem_at_50%_-8%,rgba(124,58,237,0.20),transparent_70%),radial-gradient(40rem_30rem_at_95%_30%,rgba(6,182,212,0.16),transparent_70%),radial-gradient(40rem_30rem_at_0%_45%,rgba(37,99,235,0.12),transparent_70%)]" />
        <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_70%_55%_at_50%_25%,black,transparent)]" />
        <div className="absolute left-1/2 top-24 size-[900px] -translate-x-1/2 rounded-full border border-violet-300/20" />
        <div className="absolute left-1/2 top-48 size-[640px] -translate-x-1/2 rounded-full border border-dashed border-cyan-400/20 animate-orbit" />
      </div>

      <div className="container-page relative">
        <div className="mx-auto max-w-4xl text-center">
          <Link
            href="/virtual-lab"
            className="group inline-flex animate-fade-up items-center gap-2 rounded-full border border-violet-200/80 bg-white/80 py-1 pl-1 pr-3.5 text-[13px] font-medium text-slate-700 shadow-[0_8px_24px_-12px_rgba(124,58,237,0.45)] backdrop-blur transition-colors hover:border-violet-300"
          >
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-gradient px-2.5 py-0.5 text-[12px] font-semibold text-white">
              <Sparkles className="size-3" aria-hidden="true" />
              Yangi
            </span>
            O‘zbekiston uchun virtual kimyo laboratoriyasi
            <ArrowRight className="size-3.5 text-violet-500 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>

          <h1 className="mt-7 animate-fade-up text-[38px] font-extrabold leading-[1.04] tracking-[-0.035em] text-slate-950 [animation-delay:80ms] sm:text-6xl lg:text-[76px]">
            Kimyoni tushunish osonroq,{" "}
            <span className="relative sm:whitespace-nowrap">
              <span className="text-brand-gradient">reaksiyani ko‘rsangiz</span>
              <svg className="absolute -bottom-2 left-0 h-3 w-full text-cyan-400/70" viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden="true">
                <path d="M2 9C60 3 140 1 298 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" fill="none" />
              </svg>
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl animate-fade-up text-[16px] leading-relaxed text-slate-600 [animation-delay:160ms] sm:text-lg">
            Moddalarni tanlang, qurilmani yig‘ing va reaksiyani jonli kuzating. Maktablar, litseylar va
            universitetlar uchun — kimyo kabinetida reaktiv yetishmasa ham, bevosita brauzerda.
          </p>

          <div className="mt-9 flex animate-fade-up flex-col items-center justify-center gap-3 [animation-delay:240ms] sm:flex-row">
            <Link
              href="/virtual-lab"
              className="btn-brand inline-flex w-full items-center justify-center gap-2 rounded-2xl px-7 py-4 text-[15px] font-semibold sm:w-auto"
            >
              <FlaskConical className="size-4.5" aria-hidden="true" />
              Laboratoriyani ochish
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="#qanday-ishlaydi"
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-7 py-4 text-[15px] font-semibold text-slate-800 backdrop-blur transition-colors hover:border-violet-300 hover:bg-white sm:w-auto"
            >
              <PlayCircle className="size-4.5 text-violet-600" aria-hidden="true" />
              Qanday ishlaydi
            </Link>
          </div>

          <ul className="mt-6 flex animate-fade-up flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] font-medium text-slate-500 [animation-delay:320ms]">
            {perks.map((perk) => (
              <li key={perk} className="inline-flex items-center gap-1.5">
                <Check className="size-4 text-emerald-500" aria-hidden="true" />
                {perk}
              </li>
            ))}
          </ul>
        </div>

        {/* Product frame: a real capture of the virtual lab */}
        <div className="relative mx-auto mt-16 max-w-6xl animate-rise-tilt [animation-delay:200ms] lg:mt-20">
          <div className="glow-frame rounded-[22px]">
            <div className="overflow-hidden rounded-[20px] bg-[#0c1424] ring-1 ring-black/5">
              <div className="flex items-center gap-2 border-b border-white/5 bg-[#0f1a2e] px-4 py-3">
                <span className="size-3 rounded-full bg-[#ff5f57]" />
                <span className="size-3 rounded-full bg-[#febc2e]" />
                <span className="size-3 rounded-full bg-[#28c840]" />
                <span className="mx-auto hidden rounded-md bg-white/5 px-24 py-1 font-mono text-[11.5px] text-slate-400 sm:block">
                  kimyolab.uz/virtual-lab
                </span>
              </div>
              <Image
                src="/images/product/virtual-lab.jpg"
                alt="Virtual laboratoriya: kalsiy karbonat va xlorid kislota reaksiyasi natijasi"
                width={2880}
                height={1720}
                priority
                sizes="(min-width: 1280px) 1152px, 100vw"
                className="h-auto w-full"
              />
            </div>
          </div>

          {/* Floating callouts */}
          <div className="absolute -left-6 top-1/3 hidden w-64 animate-float rounded-2xl border border-white/70 bg-white/90 p-4 shadow-[0_24px_50px_-20px_rgba(37,99,235,0.45)] backdrop-blur lg:block xl:-left-14">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-violet-600">Reaksiya tenglamasi</p>
            <p className="mt-2 font-mono text-[13px] font-semibold leading-relaxed text-slate-800">
              CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑
            </p>
            <p className="mt-2 text-[12px] text-slate-500">Tenglama avtomatik tuziladi</p>
          </div>
          <div className="absolute -right-6 bottom-16 hidden w-60 animate-float-slow rounded-2xl border border-white/70 bg-white/90 p-4 shadow-[0_24px_50px_-20px_rgba(124,58,237,0.45)] backdrop-blur lg:block xl:-right-12">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white">
                <Check className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[13.5px] font-bold text-slate-900">Tajriba yakunlandi</p>
                <p className="text-[12px] text-slate-500">Natija jurnalga saqlandi</p>
              </div>
            </div>
          </div>
        </div>

        {/* Facts drawn from the lab engine's own data */}
        <dl className="mx-auto mt-16 grid max-w-5xl grid-cols-2 gap-px overflow-hidden rounded-3xl border border-slate-200/80 bg-slate-200/80 shadow-[0_20px_50px_-30px_rgba(37,99,235,0.4)] lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-white/90 px-6 py-6 text-center backdrop-blur">
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <span className="block text-4xl font-extrabold tracking-tight text-brand-gradient">{s.value}</span>
                <span className="mt-1 block text-[13px] font-medium text-slate-500">{s.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
