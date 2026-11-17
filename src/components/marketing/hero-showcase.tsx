"use client";

import Image from "next/image";
import {
  ArrowRight,
  Check,
  FlaskConical,
  Sparkles,
  WrenchIcon,
  BotIcon,
  ScaleIcon,
  AtomIcon,
  CheckCircle2,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { reactions, scenarios, substances } from "@/lib/lab/chemistry";
import { Badge } from "@/components/ui/badge";

const stats = [
  { value: "100%", label: "O‘zbekiston maktab dasturiga mos" },
  { value: String(reactions.length) + "+", label: "kimyoviy reaksiya" },
  { value: String(scenarios.length) + "+", label: "tayyor laboratoriya ishi" },
  { value: "0 so‘m", label: "reaktiv va idish xarajatlari" },
];

const perks = [
  "Maktab va litsey darsliklari asosida",
  "O‘rnatish shart emas — to‘g‘ridan-to‘g‘ri brauzerda",
  "Kislota va olov bilan 100% xavfsiz tajriba",
];

export function HeroShowcase() {
  return (
    <section className="relative overflow-hidden bg-background pb-20 pt-10 sm:pt-16 lg:pb-28">
      {/* Background gradients: Uzbekistan flag colors inspired (cyan-blue, emerald green, deep purple) */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(55rem_34rem_at_50%_-10%,rgba(14,165,233,0.18),transparent_70%),radial-gradient(40rem_30rem_at_90%_25%,rgba(16,185,129,0.14),transparent_70%),radial-gradient(40rem_30rem_at_10%_40%,rgba(99,102,241,0.12),transparent_70%)]" />
        <div className="absolute inset-0 bg-grid opacity-40 [mask-image:radial-gradient(ellipse_70%_55%_at_50%_25%,black,transparent)]" />
      </div>

      <div className="container-page relative">
        <div className="mx-auto max-w-4xl text-center">
          {/* Top pill */}
          <div className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-primary/20 bg-card/80 py-1.5 pl-2 pr-4 text-xs sm:text-[13px] font-medium text-foreground shadow-card backdrop-blur">
            <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
              <Sparkles className="size-3" aria-hidden="true" />
              O‘zbekiston #1
            </span>
            <span className="text-muted-foreground">Maktab va litseylar uchun virtual kimyo platformasi</span>
            <span className="text-xs">🇺🇿</span>
          </div>

          {/* Main Title */}
          <h1 className="mt-6 animate-fade-up text-[36px] font-black leading-[1.08] tracking-[-0.035em] text-foreground [animation-delay:80ms] sm:text-6xl lg:text-[72px]">
            Kimyoni shunchaki yodlamang,{" "}
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-sky-500 via-blue-600 to-emerald-500 bg-clip-text text-transparent">
                tajribada o‘zingiz kashf eting
              </span>
              <svg
                className="absolute -bottom-2 left-0 h-3 w-full text-emerald-500/60"
                viewBox="0 0 300 12"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M2 9C60 3 140 1 298 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" fill="none" />
              </svg>
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl animate-fade-up text-[15px] leading-relaxed text-muted-foreground [animation-delay:160ms] sm:text-lg">
            Reaktivlar yetishmasligi muammosini unuting! O‘zbekiston maktab darsliklari bo‘yicha probirka va reaktivlarni tanlang, qizdiring, cho‘kma va gaz ajralishini kompyuter yoki telefonda jonli kuzating.
          </p>

          {/* Call to actions */}
          <div className="mt-8 flex animate-fade-up flex-col items-center justify-center gap-3 [animation-delay:240ms] sm:flex-row">
            <Link
              href="/virtual-lab"
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 px-8 py-4 text-[15px] font-bold text-white shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.02] active:scale-95 sm:w-auto"
            >
              <FlaskConical className="size-5" aria-hidden="true" />
              Laboratoriyani boshlash
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>

            <Link
              href="/tools"
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-border/80 bg-card/90 px-6 py-4 text-[15px] font-semibold text-foreground backdrop-blur transition-all hover:border-primary/40 hover:bg-card sm:w-auto shadow-sm"
            >
              <WrenchIcon className="size-4 text-emerald-500" aria-hidden="true" />
              Kimyogar Asboblari
            </Link>

            <Link
              href="/ai-tutor"
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-border/80 bg-card/90 px-6 py-4 text-[15px] font-semibold text-foreground backdrop-blur transition-all hover:border-primary/40 hover:bg-card sm:w-auto shadow-sm"
            >
              <BotIcon className="size-4 text-sky-500" aria-hidden="true" />
              AI Repetitor
            </Link>
          </div>

          {/* Perks list */}
          <ul className="mt-6 flex animate-fade-up flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13px] font-medium text-muted-foreground [animation-delay:320ms]">
            {perks.map((perk) => (
              <li key={perk} className="inline-flex items-center gap-1.5">
                <Check className="size-4 text-emerald-500" aria-hidden="true" />
                {perk}
              </li>
            ))}
          </ul>
        </div>

        {/* Product preview card */}
        <div className="relative mx-auto mt-14 max-w-6xl lg:mt-18">
          {/* Decorative glow */}
          <div className="absolute -inset-1 rounded-[28px] bg-gradient-to-r from-sky-500/25 via-emerald-500/20 to-indigo-500/25 blur-xl opacity-75" />

          <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-border/80 bg-[#09111e] shadow-2xl">
            {/* Browser top chrome */}
            <div className="flex items-center justify-between border-b border-white/10 bg-[#0c1626] px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="size-3 rounded-full bg-[#ff5f57]" />
                <span className="size-3 rounded-full bg-[#febc2e]" />
                <span className="size-3 rounded-full bg-[#28c840]" />
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-white/5 px-4 py-1 font-mono text-[11px] sm:text-xs text-slate-300 border border-white/5">
                <span className="text-emerald-400">https://</span>
                <span className="text-white font-semibold">molarya.uz</span>
                <span className="text-slate-400">/virtual-lab</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Jonli laboratoriya
              </div>
            </div>

            {/* Product image */}
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-950">
              <Image
                src="/images/product/virtual-lab.jpg"
                alt="Molarya UZ Virtual Kimyo Laboratoriyasi"
                width={2880}
                height={1720}
                priority
                className="h-full w-full object-cover object-top"
              />

              {/* Floating interactive overlays */}
              <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 flex flex-wrap gap-2">
                <div className="rounded-xl border border-white/15 bg-slate-900/85 backdrop-blur-md px-3.5 py-2 text-white shadow-lg">
                  <div className="text-[10px] uppercase font-bold text-sky-400">Tajriba natijasi</div>
                  <div className="text-xs sm:text-sm font-mono font-bold">CaCO₃ + 2HCl → CaCl₂ + CO₂↑ + H₂O</div>
                </div>
                <div className="rounded-xl border border-white/15 bg-slate-900/85 backdrop-blur-md px-3 py-2 text-white shadow-lg hidden sm:flex items-center gap-2">
                  <span className="size-2 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-xs font-semibold">CO₂ gaz ajralishi kuzatilmoqda</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Bottom Stats */}
        <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 max-w-5xl mx-auto">
          {stats.map((s, i) => (
            <div
              key={i}
              className="rounded-2xl border border-border/70 bg-card p-4 sm:p-5 text-center shadow-card hover:border-primary/40 transition-colors"
            >
              <div className="font-display text-2xl sm:text-3xl font-black text-foreground bg-gradient-to-r from-sky-500 to-emerald-500 bg-clip-text text-transparent">
                {s.value}
              </div>
              <div className="mt-1 text-xs text-muted-foreground font-medium">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
