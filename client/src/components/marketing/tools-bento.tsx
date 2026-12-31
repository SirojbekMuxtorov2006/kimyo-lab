import {
  ArrowUpRightIcon,
  AtomIcon,
  BookOpenIcon,
  BrainCircuitIcon,
  CalculatorIcon,
  FlaskConicalIcon,
  LayersIcon,
  SparklesIcon,
  TrophyIcon,
  type LucideIcon,
} from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { asLang } from "@/lib/science/i18n";

const TEXT = {
  uz: {
    eyebrow: "Bitta joyda",
    title: "O‘rganish uchun kerak hamma vosita",
    sub: "Laboratoriya, AI ustoz, molekulalar, testlar va kalkulyator — hammasi bir joyda, brauzerda.",
    ask: "Osh tuzi nega suvda eriydi?",
    answer: "Suv molekulalari Na⁺ va Cl⁻ ionlarini o‘rab, kristalldan ajratadi.",
    quiz: "Eng yengil element?",
    calc: "Suvning molyar massasi",
    libBadge: "Darsliklar · Formulalar · Moddalar",
    labBadge: "118 element · 210 tajriba",
  },
  ru: {
    eyebrow: "Всё в одном месте",
    title: "Все инструменты для учёбы",
    sub: "Лаборатория, ИИ-учитель, молекулы, тесты и калькулятор — всё в одном месте, в браузере.",
    ask: "Почему соль растворяется в воде?",
    answer: "Молекулы воды окружают ионы Na⁺ и Cl⁻ и отрывают их от кристалла.",
    quiz: "Самый лёгкий элемент?",
    calc: "Молярная масса воды",
    libBadge: "Учебники · Формулы · Вещества",
    labBadge: "118 элементов · 210 опытов",
  },
  en: {
    eyebrow: "All in one place",
    title: "Every tool you need to learn",
    sub: "Lab, AI tutor, molecules, quizzes and calculators — all in one place, right in your browser.",
    ask: "Why does salt dissolve in water?",
    answer: "Water molecules surround the Na⁺ and Cl⁻ ions and pull them off the crystal.",
    quiz: "Lightest element?",
    calc: "Molar mass of water",
    libBadge: "Textbooks · Formulas · Substances",
    labBadge: "118 elements · 210 experiments",
  },
};

const CELLS: [string, string][] = [
  ["H", "bg-rose-400 text-rose-950"],
  ["Li", "bg-amber-300 text-amber-950"],
  ["Be", "bg-amber-300 text-amber-950"],
  ["B", "bg-lime-300 text-lime-950"],
  ["C", "bg-emerald-300 text-emerald-950"],
  ["N", "bg-sky-300 text-sky-950"],
  ["O", "bg-blue-300 text-blue-950"],
  ["F", "bg-indigo-300 text-indigo-950"],
  ["Ne", "bg-violet-300 text-violet-950"],
  ["Na", "bg-fuchsia-300 text-fuchsia-950"],
  ["Mg", "bg-rose-300 text-rose-950"],
  ["Al", "bg-cyan-300 text-cyan-950"],
];

function TileHead({
  icon: Icon,
  title,
  desc,
  tone = "light",
  iconClass = "",
}: {
  icon: LucideIcon;
  title: string;
  desc: string;
  tone?: "light" | "dark";
  iconClass?: string;
}) {
  return (
    <div className="flex items-start gap-3.5">
      <span className={`pop grid size-12 shrink-0 place-items-center rounded-2xl ${iconClass}`}>
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block text-lg font-extrabold leading-snug ${tone === "dark" ? "text-white" : "text-foreground"}`}>{title}</span>
        <span className={`mt-0.5 block text-sm leading-snug ${tone === "dark" ? "text-slate-300" : "text-muted-foreground"}`}>{desc}</span>
      </span>
      <span
        className={`grid size-9 shrink-0 place-items-center rounded-full transition-all duration-300 group-hover:rotate-12 group-hover:scale-110 ${
          tone === "dark" ? "bg-white/10 text-white" : "bg-muted text-foreground group-hover:bg-primary group-hover:text-primary-foreground"
        }`}
        aria-hidden="true"
      >
        <ArrowUpRightIcon className="size-4" />
      </span>
    </div>
  );
}

/** Asymmetric grid of the tools; each tile shows a small, still sample of what is inside. */
export async function ToolsBento() {
  const t = await getTranslations("HeroV2.quick");
  const x = TEXT[asLang(await getLocale())];
  const tile = "lift group relative flex flex-col justify-between gap-6 overflow-hidden rounded-[28px] border p-6";

  return (
    <section id="imkoniyatlar" className="relative overflow-hidden bg-background py-16 sm:py-24">
      <div className="pointer-events-none absolute -left-32 top-24 -z-0 size-80 rounded-full bg-violet-400/10 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 bottom-10 -z-0 size-80 rounded-full bg-lime-400/15 blur-3xl" aria-hidden="true" />
      <div className="container-page relative">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px]">
            <SparklesIcon className="size-3.5" aria-hidden="true" />
            {x.eyebrow}
          </span>
          <h2 className="mt-4 text-balance text-3xl font-black text-foreground sm:text-4xl lg:text-[44px]">{x.title}</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground sm:text-base">{x.sub}</p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
          {/* Virtual lab — hero tile */}
          <Link href="/virtual-lab" className={`${tile} tone-lime border-white/10 bg-[linear-gradient(135deg,#0b1220_0%,#132444_55%,#1d3a6b_100%)] text-white shadow-[0_28px_60px_-30px_rgba(15,23,42,0.7)] md:col-span-2 lg:col-span-4`}>
            <div className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-lime-400/25 blur-3xl transition-all duration-500 group-hover:bg-lime-400/35" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-60" aria-hidden="true" />
            <div className="relative">
              <TileHead
                icon={FlaskConicalIcon}
                title={t("labTitle")}
                desc={t("labDesc")}
                tone="dark"
                iconClass="bg-gradient-to-br from-lime-300 to-lime-500 text-lime-950 shadow-[0_12px_26px_-10px_rgba(163,230,53,0.7)]"
              />
              <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-lime-200">
                <span className="size-1.5 rounded-full bg-lime-300" aria-hidden="true" />
                {x.labBadge}
              </span>
            </div>
            <div className="relative grid grid-cols-6 gap-2" aria-hidden="true">
              {CELLS.map(([symbol, color], index) => (
                <span
                  key={symbol}
                  style={{ transitionDelay: `${index * 18}ms` }}
                  className={`flex h-11 items-center justify-center rounded-xl font-mono text-sm font-black shadow-[inset_0_-2px_0_rgba(0,0,0,0.12)] transition-transform duration-300 group-hover:-translate-y-1 ${color}`}
                >
                  {symbol}
                </span>
              ))}
            </div>
          </Link>

          {/* AI tutor */}
          <Link href="/ai-tutor" className={`${tile} tone-violet border-white/10 bg-[linear-gradient(150deg,#4c1d95_0%,#6d28d9_48%,#a21caf_100%)] text-white shadow-[0_28px_60px_-30px_rgba(109,40,217,0.65)] md:col-span-1 lg:col-span-2`}>
            <div className="pointer-events-none absolute -bottom-16 -right-10 size-52 rounded-full bg-fuchsia-400/30 blur-3xl transition-all duration-500 group-hover:bg-fuchsia-400/45" aria-hidden="true" />
            <div className="relative">
              <TileHead
                icon={BrainCircuitIcon}
                title={t("aiTitle")}
                desc={t("aiDesc")}
                tone="dark"
                iconClass="bg-white/15 text-white ring-1 ring-white/25 backdrop-blur"
              />
            </div>
            <div className="relative space-y-2 text-[13px] leading-snug" aria-hidden="true">
              <p className="ml-5 rounded-2xl rounded-br-md border border-white/15 bg-white/15 px-3.5 py-2.5 text-white backdrop-blur">{x.ask}</p>
              <p className="mr-4 rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 font-medium text-violet-950 shadow-lg">{x.answer}</p>
            </div>
          </Link>

          {/* Molecules */}
          <Link href="/molecules" className={`${tile} tone-sky border-border bg-card text-foreground md:col-span-1 lg:col-span-2`}>
            <div className="pointer-events-none absolute -right-12 -top-12 size-40 rounded-full bg-sky-400/15 blur-2xl transition-all duration-500 group-hover:bg-sky-400/25" aria-hidden="true" />
            <div className="relative">
              <TileHead
                icon={AtomIcon}
                title={t("molTitle")}
                desc={t("molDesc")}
                iconClass="bg-sky-500/12 text-sky-600 dark:text-sky-300"
              />
            </div>
            <div className="relative mx-auto w-full max-w-[15rem]" aria-hidden="true">
              <svg viewBox="0 0 220 110" className="h-28 w-full transition-transform duration-500 group-hover:scale-105">
                <defs>
                  <radialGradient id="fx-o" cx="35%" cy="30%" r="75%">
                    <stop offset="0" stopColor="#fca5a5" />
                    <stop offset="0.55" stopColor="#ef4444" />
                    <stop offset="1" stopColor="#b91c1c" />
                  </radialGradient>
                  <radialGradient id="fx-h" cx="35%" cy="30%" r="75%">
                    <stop offset="0" stopColor="#ffffff" />
                    <stop offset="0.6" stopColor="#e2e8f0" />
                    <stop offset="1" stopColor="#94a3b8" />
                  </radialGradient>
                </defs>
                <path d="M110 44 55 80M110 44l56 36" stroke="#94a3b8" strokeWidth="10" strokeLinecap="round" />
                <circle cx="110" cy="44" r="32" fill="url(#fx-o)" />
                <circle cx="54" cy="80" r="22" fill="url(#fx-h)" />
                <circle cx="166" cy="80" r="22" fill="url(#fx-h)" />
                <g fontSize="17" fontWeight="800" textAnchor="middle">
                  <text x="110" y="50" fill="#fff">O</text>
                  <text x="54" y="86" fill="#334155">H</text>
                  <text x="166" y="86" fill="#334155">H</text>
                </g>
              </svg>
            </div>
          </Link>

          {/* Quiz */}
          <Link href="/quizzes" className={`${tile} tone-amber border-border bg-card text-foreground md:col-span-1 lg:col-span-2`}>
            <div className="pointer-events-none absolute -left-12 -top-12 size-40 rounded-full bg-amber-400/15 blur-2xl transition-all duration-500 group-hover:bg-amber-400/25" aria-hidden="true" />
            <div className="relative">
              <TileHead
                icon={TrophyIcon}
                title={t("olympTitle")}
                desc={t("olympDesc")}
                iconClass="bg-amber-500/15 text-amber-600 dark:text-amber-300"
              />
            </div>
            <div className="relative rounded-2xl border border-amber-500/15 bg-amber-50/70 p-3.5 dark:bg-amber-500/[0.07]" aria-hidden="true">
              <p className="text-sm font-extrabold text-foreground">{x.quiz}</p>
              <div className="mt-2.5 grid grid-cols-3 gap-2 text-center text-xs font-bold">
                <span className="rounded-xl border border-border bg-card py-2.5 text-muted-foreground">He</span>
                <span className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-2.5 text-white shadow-[0_8px_18px_-8px_rgba(245,158,11,0.8)]">H ✓</span>
                <span className="rounded-xl border border-border bg-card py-2.5 text-muted-foreground">Li</span>
              </div>
            </div>
          </Link>

          {/* Calculators */}
          <Link href="/tools" className={`${tile} tone-teal border-border bg-card text-foreground md:col-span-1 lg:col-span-2`}>
            <div className="pointer-events-none absolute -right-12 -top-12 size-40 rounded-full bg-emerald-400/15 blur-2xl transition-all duration-500 group-hover:bg-emerald-400/25" aria-hidden="true" />
            <div className="relative">
              <TileHead
                icon={CalculatorIcon}
                title={t("calcTitle")}
                desc={t("calcDesc")}
                iconClass="bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
              />
            </div>
            <div className="relative overflow-hidden rounded-2xl bg-[#0b1220] p-4 font-mono text-white shadow-inner" aria-hidden="true">
              <div className="absolute right-0 top-0 size-24 rounded-full bg-emerald-400/20 blur-2xl" />
              <p className="relative text-[11px] uppercase tracking-wider text-emerald-300">{x.calc}</p>
              <p className="relative mt-1 text-[26px] font-black leading-none">18,015 <span className="text-sm font-medium text-slate-300">g/mol</span></p>
              <div className="relative mt-3 flex gap-1.5">
                <span className="h-1.5 flex-1 rounded-full bg-emerald-400" />
                <span className="h-1.5 flex-1 rounded-full bg-emerald-400/40" />
                <span className="h-1.5 flex-1 rounded-full bg-emerald-400/20" />
              </div>
            </div>
          </Link>

          {/* Library */}
          <Link href="/library" className={`${tile} tone-rose flex-row items-center justify-between gap-4 border-rose-500/15 bg-[linear-gradient(120deg,#fff1f2_0%,#fff7ed_55%,#fefce8_100%)] text-foreground shadow-[0_18px_40px_-26px_rgba(244,63,94,0.35)] dark:border-rose-500/20 dark:bg-[linear-gradient(120deg,rgba(244,63,94,0.14),rgba(249,115,22,0.1),rgba(250,204,21,0.08))] md:col-span-2 lg:col-span-6`}>
            <div className="pointer-events-none absolute -right-16 top-1/2 size-48 -translate-y-1/2 rounded-full bg-rose-400/15 blur-3xl" aria-hidden="true" />
            <div className="relative min-w-0 flex-1">
              <TileHead
                icon={BookOpenIcon}
                title={t("libTitle")}
                desc={t("libDesc")}
                iconClass="bg-rose-500/15 text-rose-600 dark:text-rose-300"
              />
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-rose-500/20 bg-card/70 px-3 py-1 text-[11px] font-bold text-rose-700 backdrop-blur dark:text-rose-300">
                <SparklesIcon className="size-3" aria-hidden="true" />
                {x.libBadge}
              </span>
            </div>
            <div className="relative hidden shrink-0 items-end gap-2 pr-10 sm:flex" aria-hidden="true">
              {[
                { c: "from-rose-500 to-pink-600", icon: BookOpenIcon, h: "h-24" },
                { c: "from-amber-400 to-orange-500", icon: LayersIcon, h: "h-28" },
                { c: "from-violet-500 to-purple-600", icon: SparklesIcon, h: "h-24" },
              ].map((book, i) => {
                const BookIcon = book.icon;
                return (
                  <span
                    key={i}
                    className={`flex w-14 ${book.h} items-center justify-center rounded-xl bg-gradient-to-b ${book.c} text-white shadow-[0_16px_30px_-16px_rgba(15,23,42,0.5)] ring-2 ring-white/60 transition-transform duration-300 group-hover:-translate-y-2 dark:ring-white/10`}
                    style={{ transitionDelay: `${i * 50}ms` }}
                  >
                    <BookIcon className="size-5" />
                  </span>
                );
              })}
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
