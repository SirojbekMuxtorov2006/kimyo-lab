"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRightIcon,
  AtomIcon,
  BookOpenIcon,
  BrainCircuitIcon,
  CalculatorIcon,
  CheckCircle2Icon,
  FlaskConicalIcon,
  PlayIcon,
  RocketIcon,
  SparklesIcon,
  TrophyIcon,
  UsersIcon,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { api } from "@/lib/api/client";
import type { PublicPlatformMetrics } from "@/server/analytics";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function KimyoLabHero({ initialMetrics }: { initialMetrics: PublicPlatformMetrics }) {
  const t = useTranslations("HeroV2");
  const [videoOpen, setVideoOpen] = React.useState(false);

  const metricsQuery = useQuery({
    queryKey: ["public-platform-metrics"],
    queryFn: () => api<PublicPlatformMetrics>("/metrics/public"),
    initialData: initialMetrics,
    staleTime: 30_000,
  });

  const metrics = metricsQuery.data ?? initialMetrics;

  const quickFeatures = [
    {
      href: "/virtual-lab",
      title: t("quick.labTitle"),
      desc: t("quick.labDesc"),
      icon: FlaskConicalIcon,
      iconBg: "from-sky-500/20 to-blue-600/20 text-blue-600 dark:text-sky-400",
    },
    {
      href: "/ai-tutor",
      title: t("quick.aiTitle"),
      desc: t("quick.aiDesc"),
      icon: BrainCircuitIcon,
      iconBg: "from-emerald-500/20 to-teal-500/20 text-emerald-600 dark:text-emerald-400",
    },
    {
      href: "/tools",
      title: t("quick.calcTitle"),
      desc: t("quick.calcDesc"),
      icon: CalculatorIcon,
      iconBg: "from-violet-500/20 to-purple-600/20 text-violet-600 dark:text-violet-400",
    },
    {
      href: "/molecules",
      title: t("quick.molTitle"),
      desc: t("quick.molDesc"),
      icon: AtomIcon,
      iconBg: "from-cyan-500/20 to-sky-600/20 text-cyan-600 dark:text-cyan-400",
    },
    {
      href: "/quizzes",
      title: t("quick.olympTitle"),
      desc: t("quick.olympDesc"),
      icon: TrophyIcon,
      iconBg: "from-amber-500/20 to-orange-500/20 text-amber-600 dark:text-amber-400",
    },
    {
      href: "/library",
      title: t("quick.libTitle"),
      desc: t("quick.libDesc"),
      icon: BookOpenIcon,
      iconBg: "from-indigo-500/20 to-violet-600/20 text-indigo-600 dark:text-indigo-400",
    },
  ] as const;

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-[#071638] via-[#091A40] to-[#0B1F4D] pb-16 pt-10 text-white sm:pb-20 sm:pt-14">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -left-24 top-10 h-96 w-96 rounded-full bg-[#713CF4]/20 blur-[120px]" />
          <div className="absolute right-0 top-0 h-[440px] w-[520px] rounded-full bg-[#168BFF]/25 blur-[130px]" />
          <div className="absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-[#20D7F5]/20 blur-[110px]" />
        </div>

        <div className="container-page relative grid items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6"
          >
            {metrics.isPilot ? (
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#20D7F5]/40 bg-[#20D7F5]/12 px-3.5 py-1 text-xs font-bold text-cyan-100">
                <SparklesIcon className="size-3.5 text-[#20D7F5]" aria-hidden="true" />
                <span>{t("pilotBadge")}</span>
              </div>
            ) : null}

            <h1 className="text-[36px] font-black leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-[56px]">
              {t("titleLine1")}{" "}
              <span className="block">
                <span className="bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#60A5FA] bg-clip-text text-transparent">
                  {t("titleHighlight")}
                </span>{" "}
                {t("titleLine2End")}
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-[15.5px] leading-relaxed text-slate-300 sm:text-[17px]">
              {t("description")}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
              <Link
                href="/virtual-lab"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#4F46E5] via-[#713CF4] to-[#6366F1] px-7 py-3.5 text-[15px] font-bold text-white shadow-[0_12px_34px_-6px_rgba(113,60,244,0.85)] transition-all hover:scale-[1.03] hover:brightness-110 active:scale-95 sm:w-auto"
              >
                <RocketIcon className="size-4" aria-hidden="true" />
                {t("startCta")}
                <ArrowRightIcon className="size-4" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={() => setVideoOpen(true)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-[15px] font-semibold text-white backdrop-blur-md transition-all hover:border-cyan-400/50 hover:bg-white/15 sm:w-auto"
              >
                <span className="flex size-6 items-center justify-center rounded-full border border-white/40 bg-white/10">
                  <PlayIcon className="ml-0.5 size-3 fill-white" aria-hidden="true" />
                </span>
                {t("videoCta")}
              </button>
            </div>

            {/* Real Platform Metrics from `users` & `events` tables */}
            <div className="mt-9 border-t border-white/10 pt-5">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {t("liveStatsNote")}
                </span>
                {metrics.isPilot ? (
                  <span className="rounded-full border border-amber-400/35 bg-amber-400/15 px-2.5 py-0.5 text-[10.5px] font-bold text-amber-200">
                    {t("pilotBadge")}
                  </span>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#20D7F5]/15 text-[#20D7F5]">
                    <UsersIcon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-base font-black leading-none text-white tabular-nums sm:text-lg">
                      {metrics.usersCount.toLocaleString()}
                    </p>
                    <p className="mt-1 text-[11px] leading-tight text-slate-400">{t("usersLabel")}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
                    <FlaskConicalIcon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-base font-black leading-none text-white tabular-nums sm:text-lg">
                      {metrics.experimentsCount.toLocaleString()}
                    </p>
                    <p className="mt-1 text-[11px] leading-tight text-slate-400">{t("experimentsLabel")}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-400">
                    <CheckCircle2Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-base font-black leading-none text-white tabular-nums sm:text-lg">
                      {metrics.quizzesAndAiCount.toLocaleString()}
                    </p>
                    <p className="mt-1 text-[11px] leading-tight text-slate-400">{t("solvedLabel")}</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Futuristic 3D Chemistry Illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="relative mx-auto flex min-h-[290px] w-full max-w-[460px] items-center justify-center overflow-visible sm:min-h-[340px] lg:col-span-6 lg:max-w-none"
          >
            <p className="pointer-events-none absolute right-0 top-0 hidden text-right font-serif text-base italic leading-snug text-cyan-100/90 sm:block">
              {t("motto1")}
              <br />
              {t("motto2")}
              <br />
              {t("motto3")}
            </p>

            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute right-8 top-4 z-20 flex h-16 w-16 -rotate-6 flex-col justify-between rounded-2xl border border-[#20D7F5]/50 bg-gradient-to-br from-[#168BFF]/50 to-[#091A40]/85 p-2 shadow-[0_0_28px_-4px_rgba(32,215,245,0.65)] backdrop-blur-md sm:right-24 sm:top-10 sm:h-[74px] sm:w-[74px] sm:p-2"
            >
              <span className="font-mono text-[9px] font-bold text-cyan-200">6</span>
              <span className="text-center text-xl font-black leading-none text-white sm:text-2xl">C</span>
              <span className="text-center text-[8.5px] font-semibold text-cyan-100">Carbon</span>
            </motion.div>

            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
              className="absolute right-1 top-24 z-20 flex h-16 w-16 rotate-6 flex-col justify-between rounded-2xl border border-[#20D7F5]/50 bg-gradient-to-br from-[#2563EB]/55 to-[#091A40]/85 p-2 shadow-[0_0_28px_-4px_rgba(22,139,255,0.7)] backdrop-blur-md sm:right-4 sm:top-32 sm:h-[74px] sm:w-[74px] sm:p-2"
            >
              <span className="font-mono text-[9px] font-bold text-cyan-200">1</span>
              <span className="text-center text-xl font-black leading-none text-white sm:text-2xl">H</span>
              <span className="text-center text-[8.5px] font-semibold text-cyan-100">Hydrogen</span>
            </motion.div>

            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute bottom-2 right-4 z-20 flex h-16 w-16 -rotate-3 flex-col justify-between rounded-2xl border border-[#20D7F5]/50 bg-gradient-to-br from-[#06B6D4]/50 to-[#091A40]/85 p-2 shadow-[0_0_28px_-4px_rgba(32,215,245,0.65)] backdrop-blur-md sm:bottom-2 sm:right-16 sm:h-[74px] sm:w-[74px] sm:p-2"
            >
              <span className="font-mono text-[9px] font-bold text-cyan-200">8</span>
              <span className="text-center text-xl font-black leading-none text-white sm:text-2xl">O</span>
              <span className="text-center text-[8.5px] font-semibold text-cyan-100">Oxygen</span>
            </motion.div>

            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
              className="pointer-events-none absolute left-0 top-2 z-10 h-28 w-28 sm:left-10 sm:top-4 sm:h-36 sm:w-36"
            >
              <svg aria-hidden="true" viewBox="0 0 140 140" className="h-full w-full drop-shadow-[0_0_16px_rgba(32,215,245,0.7)]">
                <ellipse cx="70" cy="70" rx="58" ry="22" fill="none" stroke="#20D7F5" strokeWidth="2.5" opacity="0.85" />
                <ellipse cx="70" cy="70" rx="58" ry="22" fill="none" stroke="#60A5FA" strokeWidth="2.5" opacity="0.85" transform="rotate(60 70 70)" />
                <ellipse cx="70" cy="70" rx="58" ry="22" fill="none" stroke="#A78BFA" strokeWidth="2.5" opacity="0.85" transform="rotate(120 70 70)" />
                <circle cx="70" cy="70" r="14" fill="url(#atomCore)" />
                <circle cx="128" cy="70" r="5" fill="#20D7F5" />
                <circle cx="42" cy="22" r="4.5" fill="#A78BFA" />
                <circle cx="42" cy="118" r="4.5" fill="#60A5FA" />
                <defs>
                  <radialGradient id="atomCore" cx="35%" cy="35%">
                    <stop offset="0%" stopColor="#67E8F9" />
                    <stop offset="60%" stopColor="#2563EB" />
                    <stop offset="100%" stopColor="#713CF4" />
                  </radialGradient>
                </defs>
              </svg>
            </motion.div>

            <div className="relative z-10 flex flex-col items-center">
              <svg viewBox="0 0 260 280" className="h-72 w-64 drop-shadow-[0_0_38px_rgba(22,139,255,0.75)] sm:h-80 sm:w-72" role="img" aria-label={t("flaskAria")}>
                <ellipse cx="130" cy="248" rx="95" ry="18" fill="url(#podiumGlow)" opacity="0.7" />
                <ellipse cx="130" cy="246" rx="72" ry="11" fill="none" stroke="#20D7F5" strokeWidth="2" opacity="0.9" />
                <path d="M72 152 L188 152 L214 222 Q220 238 200 238 L60 238 Q40 238 46 222 Z" fill="url(#flaskLiquid)" />
                <circle cx="105" cy="212" r="7" fill="#67E8F9" opacity="0.85" />
                <circle cx="148" cy="196" r="10" fill="#20D7F5" opacity="0.8" />
                <circle cx="125" cy="176" r="5.5" fill="#FFFFFF" opacity="0.85" />
                <circle cx="164" cy="220" r="6" fill="#93C5FD" opacity="0.75" />
                <circle cx="120" cy="128" r="5" fill="#20D7F5" opacity="0.9" />
                <circle cx="142" cy="108" r="4" fill="#67E8F9" opacity="0.85" />
                <path
                  d="M104 34 L104 92 L46 222 Q38 240 60 240 L200 240 Q222 240 214 222 L156 92 L156 34"
                  fill="url(#glassSheen)"
                  stroke="#93C5FD"
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
                <rect x="94" y="26" width="72" height="12" rx="6" fill="#DBEAFE" stroke="#60A5FA" strokeWidth="2.5" />
                <path d="M112 96 L64 216" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.55" />
                <defs>
                  <linearGradient id="flaskLiquid" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#20D7F5" />
                    <stop offset="50%" stopColor="#168BFF" />
                    <stop offset="100%" stopColor="#1D4ED8" />
                  </linearGradient>
                  <linearGradient id="glassSheen" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#20D7F5" stopOpacity="0.06" />
                  </linearGradient>
                  <radialGradient id="podiumGlow">
                    <stop offset="0%" stopColor="#20D7F5" />
                    <stop offset="100%" stopColor="#071638" stopOpacity="0" />
                  </radialGradient>
                </defs>
              </svg>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="relative z-20 -mt-7 bg-transparent pb-6">
        <div className="container-page">
          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
            {quickFeatures.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                >
                  <Link
                    href={item.href}
                    className="group flex h-full items-center gap-2.5 rounded-2xl border border-[#E2E8F8] bg-card p-3 shadow-[0_10px_30px_-14px_rgba(16,27,60,0.16)] transition-all duration-300 hover:-translate-y-1 hover:border-[#713CF4]/40 hover:shadow-[0_18px_36px_-14px_rgba(113,60,244,0.28)] dark:border-border"
                  >
                    <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${item.iconBg}`}>
                      <Icon className="size-5 transition-transform duration-300 group-hover:scale-110" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-bold leading-snug text-foreground group-hover:text-[#713CF4]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[10.5px] leading-tight text-muted-foreground">
                        {item.desc}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <Dialog open={videoOpen} onOpenChange={setVideoOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{t("modalTitle")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-[#071638] via-[#091A40] to-[#1E1B4B] p-6 text-white">
              <p className="text-xs font-bold uppercase tracking-wider text-[#20D7F5]">{t("modalEyebrow")}</p>
              <h3 className="mt-1 text-xl font-extrabold">{t("modalHeading")}</h3>
              <ul className="mt-4 space-y-2 text-sm text-slate-200">
                <li>• {t("modalItem1")}</li>
                <li>• {t("modalItem2")}</li>
                <li>• {t("modalItem3")}</li>
                <li>• {t("modalItem4")}</li>
              </ul>
            </div>
            <div className="flex justify-end gap-2">
              <Link
                href="/virtual-lab"
                onClick={() => setVideoOpen(false)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#713CF4] px-5 py-2.5 text-sm font-bold text-white"
              >
                {t("modalCta")}
              </Link>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
