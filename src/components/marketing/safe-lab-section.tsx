import { CheckCircle2, Flame, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Link } from "@/i18n/navigation";

const POINTS = [
  {
    title: "100% Xavfsiz tajribalar",
    desc: "Kuchli kislotalar, ishqorlar va qizdirish jarayonlari kuyish, portlash va zaharli gaz xavfisiz bajariladi.",
    icon: ShieldCheck,
    color: "from-emerald-500 to-cyan-500",
  },
  {
    title: "Cheksiz qayta urinish",
    desc: "Xato qilganda hech qanday shisha idish sinmaydi va qimmat reaktiv isrof bo‘lmaydi — bir bosishda qayta boshlang.",
    icon: Zap,
    color: "from-[#2563EB] to-[#713CF4]",
  },
  {
    title: "Jonli kimyoviy vizualizatsiya",
    desc: "Cho‘kma rangi, gaz pufakchalari, indikator o‘zgarishi va harorat ta’siri real reaksiya qonuniyatlariga asoslangan.",
    icon: Flame,
    color: "from-amber-500 to-rose-500",
  },
];

export function SafeLabSection() {
  return (
    <section className="bg-background py-14 sm:py-20">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[2rem] border border-[#DCE3F6] bg-card p-6 shadow-[0_20px_60px_-28px_rgba(7,22,56,0.2)] dark:border-border sm:p-10 lg:p-12">
          <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[#20D7F5]/10 blur-3xl" aria-hidden="true" />
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="size-3.5" />
                Xavfsiz Muhit
              </span>
              <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight text-foreground sm:text-4xl">
                Xavfsiz muhitda{" "}
                <span className="bg-gradient-to-r from-[#2563EB] to-[#713CF4] bg-clip-text text-transparent">
                  kimyoni tushuning.
                </span>
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                Ko‘plab maktablarda reaktivlar yetishmasligi yoki xavfsizlik sababli amaliy darslar faqat doskada o‘tiladi. Kimyo-Lab har bir o‘quvchiga shaxsiy xavfsiz laboratoriya beradi.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/virtual-lab"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#713CF4] px-5 py-3 text-sm font-bold text-white shadow-[0_10px_28px_-8px_rgba(113,60,244,0.75)] transition-all hover:brightness-110"
                >
                  <Sparkles className="size-4" />
                  Laboratoriyani sinash →
                </Link>
              </div>
            </div>

            <div className="grid gap-4 lg:col-span-7">
              {POINTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-4 rounded-2xl border border-border/70 bg-muted/35 p-5 transition-all hover:border-[#713CF4]/35"
                  >
                    <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${item.color} text-white shadow-sm`}>
                      <Icon className="size-5" />
                    </span>
                    <div>
                      <h3 className="flex items-center gap-2 text-base font-extrabold text-foreground">
                        {item.title}
                        <CheckCircle2 className="size-4 text-emerald-500" />
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                    </div>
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
