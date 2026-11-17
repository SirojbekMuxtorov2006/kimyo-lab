import Image from "next/image";
import { ArrowRight, Check, MapPin, School, Sparkles, Users } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";

export function SchoolPilotSection() {
  return (
    <section
      id="maktab-sinovi"
      aria-labelledby="pilot-title"
      className="aurora relative scroll-mt-20 overflow-hidden py-16 lg:py-24 border-t border-border/60"
    >
      <div className="container-page mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <div className="max-w-lg space-y-5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
              <Sparkles className="size-3.5 text-primary" />
              O‘zbekiston Maktablari Uchun
            </span>
            <Badge variant="outline" className="text-xs">
              Bepul Pilot Dasturi
            </Badge>
          </div>

          <h2
            id="pilot-title"
            className="text-2xl font-extrabold leading-tight tracking-tight text-foreground sm:text-3xl lg:text-4xl"
          >
            Maktabingizda <span className="bg-gradient-to-r from-sky-500 via-blue-600 to-emerald-500 bg-clip-text text-transparent">3 oylik bepul tajriba</span> o‘tkazing
          </h2>

          <p className="text-[15px] leading-relaxed text-muted-foreground">
            Molarya platformasi O‘zbekiston umumta’lim maktablari, Prezident maktablari va ixtisoslashtirilgan litseylarda dars sifatini oshirish uchun mo‘ljallangan. O‘qituvchilar uchun dars rejalari, metodik ko‘rsatmalar va o‘quvchilar monitoringi tizimi bepul taqdim etiladi.
          </p>

          <div className="space-y-3 pt-2">
            <div className="flex items-start gap-3">
              <span className="size-6 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <Check className="size-3.5" />
              </span>
              <p className="text-sm text-foreground">
                <b>Reaktiv va idishlar xarajatisiz:</b> barcha xavfli va qimmat reaksiyalarni interaktiv doskada ko‘rsating.
              </p>
            </div>

            <div className="flex items-start gap-3">
              <span className="size-6 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <Check className="size-3.5" />
              </span>
              <p className="text-sm text-foreground">
                <b>7–11 sinf darsliklariga to‘liq mos:</b> har bir laboratoriya mashg‘uloti davlat ta’lim dasturiga asoslangan.
              </p>
            </div>

            <div className="flex items-start gap-3">
              <span className="size-6 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <Check className="size-3.5" />
              </span>
              <p className="text-sm text-foreground">
                <b>O‘qituvchilarga metodik yordam:</b> platformadan foydalanish bo‘yicha bepul onlayn treninglar.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-emerald-500/10 p-5 shadow-card backdrop-blur">
            <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-wider">
              <MapPin className="size-3.5 text-primary" />
              O‘zbekistonning barcha viloyatlaridan arizalar qabul qilinadi
            </div>
            <p className="mt-1 text-[13.5px] leading-relaxed text-muted-foreground">
              Maktabingiz yoki o‘quv markazingiz nomidan ariza qoldiring. Mutaxassislarimiz siz bilan bog‘lanib, platformaga ulab berishadi.
            </p>
            <Link
              href="/contact?topic=school"
              className="mt-3 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-[13px] font-semibold text-white shadow-sm hover:bg-primary/90 transition-all"
            >
              <span>Maktab uchun ariza qoldirish</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Image / Showcase Collage */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <figure className="group col-span-2 overflow-hidden rounded-3xl border border-border/80 bg-card shadow-card">
            <Image
              src="/images/pilot/uz-classroom-wide.jpg"
              alt="O‘zbekiston maktab darsida Molarya interaktiv doskada"
              width={1024}
              height={576}
              unoptimized
              sizes="(min-width: 1024px) 720px, 100vw"
              className="h-auto w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <figcaption className="px-4 py-2.5 text-[12px] text-muted-foreground flex items-center justify-between">
              <span>Zamonaviy sinfxona: doskada interaktiv virtual laboratoriya</span>
              <span className="font-semibold text-primary">Toshkent, O‘zbekiston</span>
            </figcaption>
          </figure>

          <div className="group overflow-hidden rounded-3xl border border-border/80 shadow-card bg-card">
            <Image
              src="/images/pilot/uz-screen-detail.jpg"
              alt="Sinf ekranidagi virtual laboratoriya"
              width={768}
              height={432}
              unoptimized
              sizes="(min-width: 1024px) 360px, 50vw"
              className="aspect-[4/3] h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>

          <div className="group overflow-hidden rounded-3xl border border-border/80 shadow-card bg-card">
            <Image
              src="/images/pilot/uz-classroom-action.jpg"
              alt="O‘qituvchi laboratoriya ishini sinfga tushuntirmoqda"
              width={768}
              height={432}
              unoptimized
              sizes="(min-width: 1024px) 360px, 50vw"
              className="aspect-[4/3] h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
