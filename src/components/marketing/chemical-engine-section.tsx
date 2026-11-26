import { Atom, Cpu, FlaskConical, Gauge, Sparkles } from "lucide-react";
import { Link } from "@/i18n/navigation";

const ENGINE_LAYERS = [
  {
    title: "Deterministik Reaksiya Dvigateli",
    desc: "Har bir tajriba haqiqiy stexiometrik qonunlar, eruvchanlik jadvali va metallar aktivlik qatoriga tayanadi.",
    icon: Cpu,
  },
  {
    title: "Kuzatuv ↔ Tenglama Bog‘liqligi",
    desc: "Idishda cho‘kma yoki gaz paydo bo‘lgan zahoti uning balanslangan tenglamasi va ionli mexanizmi ko‘rsatiladi.",
    icon: FlaskConical,
  },
  {
    title: "Real pH & Harorat Modeli",
    desc: "Kislota-asos balansi, indikator ranglari va termik parchalanish harorati aniq hisoblanadi.",
    icon: Gauge,
  },
  {
    title: "AI + Python Tekshiruvi",
    desc: "AI Kimyo Ustoz javoblari deterministik hisoblash moduli orqali tekshiriladi — xato formulalar rad etiladi.",
    icon: Atom,
  },
];

export function ChemicalEngineSection() {
  return (
    <section id="texnologiya" className="bg-background py-14 sm:py-20">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#071638] via-[#091A40] to-[#1A1652] p-6 text-white shadow-[0_30px_80px_-30px_rgba(7,22,56,0.75)] sm:p-10 lg:p-14">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#713CF4]/30 blur-[120px]" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-[#20D7F5]/20 blur-[110px]" aria-hidden="true" />

          <div className="relative grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#20D7F5]/35 bg-[#20D7F5]/10 px-3.5 py-1 text-xs font-bold text-[#20D7F5]">
                <Sparkles className="size-3.5" />
                Kimyo-Lab Core
              </span>
              <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl">
                Molarya{" "}
                <span className="bg-gradient-to-r from-[#20D7F5] via-[#60A5FA] to-[#A855F7] bg-clip-text text-transparent">
                  Chemical Engine
                </span>
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-300">
                Kuzatuvni reaksiyaning kimyoviy mazmuni bilan bog‘laydi. O‘quvchi shunchaki animatsiya emas, balki har bir atom va ionning mantiqini tushunadi.
              </p>

              <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 font-mono text-xs text-cyan-200 backdrop-blur">
                <p className="text-slate-400">{"// Real vaqtdagi reaksiya oqimi"}</p>
                <p className="mt-1.5">Input: [CuSO₄(aq), NaOH(aq)] + Δ(t°)</p>
                <p className="text-[#20D7F5]">→ Cu(OH)₂↓ (havorang) → CuO↓ (qora) + H₂O</p>
              </div>

              <div className="mt-6">
                <Link
                  href="/reactions"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#713CF4] px-5 py-3 text-sm font-bold text-white shadow-[0_10px_28px_-8px_rgba(113,60,244,0.85)] transition-all hover:brightness-110"
                >
                  Reaksiyalar Ensiklopediyasini ochish →
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {ENGINE_LAYERS.map((layer) => {
                const Icon = layer.icon;
                return (
                  <div
                    key={layer.title}
                    className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-md transition-all hover:border-[#20D7F5]/40 hover:bg-white/[0.08]"
                  >
                    <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#713CF4] text-[#20D7F5]">
                      <Icon className="size-5" />
                    </span>
                    <h3 className="mt-4 text-base font-extrabold text-white">{layer.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{layer.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
