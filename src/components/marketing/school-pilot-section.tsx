import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { Link } from "@/i18n/navigation";

const PILOT_BENEFITS = [
  "3 oy davomida maktabning barcha sinflari uchun 100% bepul kirish",
  "O‘qituvchilar uchun bepul onboarding va tayyor dars ssenariylari",
  "Har bir sinf va o‘quvchi bo‘yicha oylik o‘zlashtirish hisoboti",
];

export function SchoolPilotSection() {
  return (
    <section id="maktab-sinovi" className="bg-background py-14 sm:py-20">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[2rem] border border-[#713CF4]/30 bg-gradient-to-r from-[#071638] via-[#131C55] to-[#2B1766] p-8 text-white shadow-[0_28px_70px_-28px_rgba(113,60,244,0.6)] sm:p-12">
          <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-[#20D7F5]/20 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold text-[#20D7F5]">
                <Sparkles className="size-3.5" />
                Maktablar uchun B2B Pilot
              </span>
              <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl">
                Maktabingizda{" "}
                <span className="text-[#20D7F5]">3 oylik bepul tajriba</span> o‘tkazing.
              </h2>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-200">
                {PILOT_BENEFITS.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#20D7F5]" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
              <Link
                href="/contact?topic=school"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#2563EB] via-[#713CF4] to-[#6366F1] px-7 py-4 text-sm font-bold text-white shadow-[0_12px_32px_-8px_rgba(113,60,244,0.9)] transition-all hover:brightness-110"
              >
                Bepul pilot so‘rash <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/for-schools"
                className="inline-flex items-center justify-center rounded-2xl border border-white/20 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
              >
                Batafsil ma’lumot
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
