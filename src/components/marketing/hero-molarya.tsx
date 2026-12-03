"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "@/i18n/navigation";
import {
  ArrowRight,
  FlaskConical,
  Laptop,
  Box,
  Languages,
  ShieldCheck,
  Building2,
} from "lucide-react";

// three.js is large and browser-only, so the scene loads after the page is interactive.
const Hero3DScene = dynamic(() => import("./hero-3d-scene").then((m) => m.Hero3DScene), { ssr: false });

export function HeroKimyoLabClassic() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="aurora relative overflow-hidden pt-6 pb-16 lg:pt-10 lg:pb-24">
      {/* Colourful drifting glows + faint grid */}
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-24 top-10 size-80 rounded-full bg-violet-500/25 blur-3xl animate-drift" aria-hidden="true" />
      <div className="pointer-events-none absolute right-0 -top-10 size-96 rounded-full bg-cyan-400/25 blur-3xl animate-float-slow" aria-hidden="true" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 size-72 rounded-full bg-fuchsia-400/15 blur-3xl animate-drift" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-50">
        <svg
          className="absolute -right-20 -top-20 h-[680px] w-[680px] text-violet-500/15 lg:h-[840px] lg:w-[840px]"
          viewBox="0 0 800 800"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="400" cy="400" r="380" stroke="currentColor" strokeWidth="1.2" strokeDasharray="6 6" />
          <circle cx="400" cy="400" r="280" stroke="currentColor" strokeWidth="1" />
          <circle cx="400" cy="400" r="180" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
          <circle cx="680" cy="400" r="8" fill="#7C3AED" fillOpacity="0.5" />
          <circle cx="220" cy="400" r="6" fill="#06B6D4" fillOpacity="0.6" />
          <circle cx="400" cy="120" r="7" fill="#2563EB" fillOpacity="0.5" />
        </svg>
      </div>

      <div className="container-page relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
          {/* Left Column */}
          <div className="max-w-2xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-200/70 bg-white/70 px-3 py-1.5 text-[13px] font-semibold text-violet-700 shadow-[0_6px_20px_-10px_rgba(124,58,237,0.5)] backdrop-blur">
              <span className="flex size-5 items-center justify-center rounded-full bg-brand-gradient text-white">
                <FlaskConical className="size-3" aria-hidden="true" />
              </span>
              <span>O‘zbekiston uchun virtual kimyo laboratoriyasi</span>
            </div>

            {/* Main Heading */}
            <h1 className="mt-5 text-[36px] font-extrabold tracking-tight text-slate-900 leading-[1.08] sm:text-5xl lg:text-[58px]">
              Kimyoni tushunish
              <br />
              osonroq,
              <br />
              <span className="text-brand-gradient">agar reaksiyani</span>
              <br />
              <span className="text-brand-gradient">ko&lsquo;rsangiz.</span>
            </h1>

            {/* Description Paragraph */}
            <p className="mt-6 text-[15px] sm:text-base leading-relaxed text-slate-600 max-w-xl">
              O&lsquo;zbekiston maktablari, litseylari va universitetlari uchun virtual laboratoriya.
              Moddalarni tanlang, qurilmani yig&lsquo;ing va reaksiyalarni kuzating — kimyo
              kabinetida reaktiv yoki jihoz yetishmasa ham, bevosita brauzerda.
            </p>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/virtual-lab"
                className="inline-flex items-center justify-center gap-2 rounded-xl btn-brand px-6 py-3.5 text-sm font-semibold text-white active:scale-[0.98]"
              >
                Laboratoriyani ochish
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="#qanday-ishlaydi"
                className="inline-flex items-center justify-center rounded-xl border border-violet-200/80 bg-white/80 px-6 py-3.5 text-sm font-semibold text-slate-800 backdrop-blur transition-all hover:border-violet-300 hover:bg-white active:scale-[0.98]"
              >
                Qanday ishlaydi
              </Link>
            </div>

            {/* Feature Badges (2 rows matching screenshot) */}
            <div className="mt-9 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-2 rounded-xl border border-white bg-white/75 px-3.5 py-2 text-[12.5px] font-medium text-slate-700 shadow-[0_8px_24px_-14px_rgba(37,99,235,0.45)] backdrop-blur">
                  <Laptop className="size-4 text-blue-600" aria-hidden="true" />
                  <span>Brauzerda ishlaydi</span>
                </div>
                <div className="inline-flex items-center gap-2 rounded-xl border border-white bg-white/75 px-3.5 py-2 text-[12.5px] font-medium text-slate-700 shadow-[0_8px_24px_-14px_rgba(37,99,235,0.45)] backdrop-blur">
                  <Box className="size-4 text-violet-600" aria-hidden="true" />
                  <span>2D va 3D tasvirlash</span>
                </div>
                <div className="inline-flex items-center gap-2 rounded-xl border border-white bg-white/75 px-3.5 py-2 text-[12.5px] font-medium text-slate-700 shadow-[0_8px_24px_-14px_rgba(37,99,235,0.45)] backdrop-blur">
                  <Languages className="size-4 text-cyan-600" aria-hidden="true" />
                  <span>O&lsquo;zbek, rus va ingliz tillarida</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-2 rounded-xl border border-white bg-white/75 px-3.5 py-2 text-[12.5px] font-medium text-slate-700 shadow-[0_8px_24px_-14px_rgba(37,99,235,0.45)] backdrop-blur">
                  <ShieldCheck className="size-4 text-emerald-600" aria-hidden="true" />
                  <span>Xavfsiz va tejamkor</span>
                </div>
                <div className="inline-flex items-center gap-2 rounded-xl border border-white bg-white/75 px-3.5 py-2 text-[12.5px] font-medium text-slate-700 shadow-[0_8px_24px_-14px_rgba(37,99,235,0.45)] backdrop-blur">
                  <Building2 className="size-4 text-fuchsia-600" aria-hidden="true" />
                  <span>Maktab kimyo kursi mavzulari</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: laptop with floating 3D molecules */}
          <div className="relative flex items-center justify-center lg:justify-end">
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 h-3/4 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(124,58,237,0.28),rgba(6,182,212,0.12),transparent)] blur-2xl"
              aria-hidden="true"
            />
            <motion.div
              className="relative w-full max-w-[540px] lg:max-w-[580px]"
              initial={reduceMotion ? false : { opacity: 0, y: 30, rotateX: 12 }}
              animate={reduceMotion ? undefined : { opacity: 1, y: [0, -10, 0], rotateX: 0 }}
              transition={
                reduceMotion
                  ? undefined
                  : {
                      opacity: { duration: 0.8 },
                      rotateX: { duration: 1, ease: [0.16, 1, 0.3, 1] },
                      y: { duration: 6, repeat: Infinity, ease: "easeInOut" },
                    }
              }
              style={{ transformPerspective: 1200 }}
            >
              <Image
                src="/images/landing/hero-laptop.png"
                alt="KimyoLab virtual kimyo laboratoriyasi interfeysi"
                width={840}
                height={560}
                priority
                className="h-auto w-full object-contain mix-blend-multiply"
              />
            </motion.div>
            {/* Molecules sit in front of the laptop but around its edges, never over the screen. */}
            <div className="pointer-events-none absolute -inset-x-4 -inset-y-14 z-10 sm:-inset-x-8" aria-hidden="true">
              <Hero3DScene animate={!reduceMotion} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
