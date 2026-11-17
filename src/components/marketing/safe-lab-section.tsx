"use client";

import Image from "next/image";
import { FlaskConical, ClipboardCheck, MonitorSmartphone } from "lucide-react";

export function SafeLabSection() {
  return (
    <section id="imkoniyatlar" className="aurora-soft relative overflow-hidden py-14 lg:py-24">
      {/* Decorative background arc on the right */}
      <div className="pointer-events-none absolute -right-20 top-1/2 -translate-y-1/2 opacity-30">
        <svg
          className="h-[520px] w-[520px] text-violet-300"
          viewBox="0 0 500 500"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="250" cy="250" r="230" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
          <circle cx="250" cy="250" r="170" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="250" cy="250" r="110" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>

      <div className="container-page relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Scientist Laboratory Image */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="gradient-border w-full shadow-[0_30px_60px_-30px_rgba(124,58,237,0.45)]">
            <div className="relative w-full overflow-hidden rounded-[calc(1.5rem-1px)] bg-slate-50">
              <Image
                src="/images/landing/scientist-uz.jpg"
                alt="Xavfsiz muhitda kimyoni tushuning — O‘zbekiston laboratoriya tajribasi"
                width={840}
                height={500}
                unoptimized
                className="h-auto w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
              <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[12px] font-semibold text-sky-700 shadow-sm backdrop-blur">
                100% xavfsiz muhit
              </span>
            </div>
            </div>
          </div>

          {/* Right Column: Text & 3 Key Features */}
          <div className="lg:col-span-6 max-w-xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-[34px] leading-tight">
              Xavfsiz muhitda <span className="text-brand-gradient">kimyoni tushuning.</span>
            </h2>
            <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-slate-600">
              Virtual muhitda kimyoviy reaksiyalarni o&lsquo;rganing: o&lsquo;zgarishlarni kuzating,
              mahsulotlarni o&lsquo;rganing va ko&lsquo;rganingizni tenglama bilan bog&lsquo;lang.
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
              {/* Feature 1 */}
              <div className="space-y-2">
                <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/20">
                  <FlaskConical className="size-5" aria-hidden="true" />
                </div>
                <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 leading-snug">
                  Xavfsiz tajribalar
                </h3>
                <p className="text-xs text-slate-500 leading-normal">
                  Xavfli reaktivlarsiz va xatarsiz
                </p>
              </div>

              {/* Feature 2 */}
              <div className="space-y-2">
                <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-violet-500/20">
                  <ClipboardCheck className="size-5" aria-hidden="true" />
                </div>
                <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 leading-snug">
                  Tushunarli natijalar
                </h3>
                <p className="text-xs text-slate-500 leading-normal">
                  Kuzatuvlar va izohlar
                </p>
              </div>

              {/* Feature 3 */}
              <div className="space-y-2">
                <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-teal-500 text-white shadow-lg shadow-violet-500/20">
                  <MonitorSmartphone className="size-5" aria-hidden="true" />
                </div>
                <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 leading-snug">
                  Istalgan qurilmadan kirish
                </h3>
                <p className="text-xs text-slate-500 leading-normal">
                  Bevosita brauzerda ishlaydi
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
