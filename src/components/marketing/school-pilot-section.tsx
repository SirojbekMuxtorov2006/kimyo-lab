import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { Link } from "@/i18n/navigation";

export function SchoolPilotSection() {
  return (
    <section
      id="maktab-sinovi"
      aria-labelledby="pilot-title"
      className="aurora relative scroll-mt-20 overflow-hidden py-16 lg:py-24"
    >
      <div className="container-page mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <div className="max-w-md">
          <p className="text-[13px] font-semibold text-brand">Haqiqiy sinfda sinovdan o‘tgan</p>
          <h2
            id="pilot-title"
            className="mt-3 text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl"
          >
            Molaryaning <span className="text-brand-gradient">ilk maktab sinovi</span>
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-slate-600">
            2026-yilda Molarya Tojikistonning Hisor shahridagi haqiqiy sinf sharoitida ilk maktab
            sinovidan o‘tdi. Virtual kimyo laboratoriyasi dars davomida ishlatilib, sinfdagi katta
            ekranda namoyish etildi.
          </p>
          <p className="mt-5 text-[15px] font-bold text-slate-900">Hisor, Tojikiston · 2026</p>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
            Sinov Molaryani maktab jihozlarida, o‘qituvchi boshchiligidagi dars jarayonida va
            haqiqiy dars paytidagi foydalanish qulayligi bo‘yicha baholashga yordam berdi.
          </p>
          <p className="mt-6 inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[13px] font-semibold text-emerald-700">
            <Check className="size-4" aria-hidden="true" />
            Ilk maktab sinovi o‘tkazildi
          </p>
          <div className="mt-6 rounded-2xl border border-violet-100 bg-white/80 p-5 shadow-[0_18px_40px_-28px_rgba(124,58,237,0.6)] backdrop-blur">
            <p className="text-[14px] font-bold text-slate-900">Keyingi bosqich — O‘zbekiston maktablari</p>
            <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">
              O‘zbekiston maktablari va litseylarida bepul 3 oylik pilot o‘tkazmoqchimiz. Maktabingiz ishtirok etishi mumkin.
            </p>
            <Link href="/contact?topic=school" className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-brand hover:text-violet">
              Pilotga ariza qoldirish
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <figure className="group col-span-2 overflow-hidden rounded-3xl border border-white bg-white shadow-[0_30px_60px_-30px_rgba(37,99,235,0.5)]">
            <Image
              src="/images/pilot/classroom-wide.jpg"
              alt="Molarya maktab darsida katta ekranda namoyish etilmoqda"
              width={1024}
              height={576}
              sizes="(min-width: 1024px) 720px, 100vw"
              className="h-auto w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <figcaption className="px-4 py-2.5 text-[12.5px] text-slate-500">
              Molarya haqiqiy maktab darsida ishlatildi.
            </figcaption>
          </figure>
          <div className="group overflow-hidden rounded-3xl border border-white shadow-[0_24px_50px_-30px_rgba(124,58,237,0.6)]">
            <Image
              src="/images/pilot/screen-detail.jpg"
              alt="Sinf ekranidagi virtual laboratoriya"
              width={768}
              height={432}
              sizes="(min-width: 1024px) 360px, 50vw"
              className="aspect-[4/5] h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
          <div className="group overflow-hidden rounded-3xl border border-white shadow-[0_24px_50px_-30px_rgba(124,58,237,0.6)]">
            <Image
              src="/images/pilot/classroom-action.jpg"
              alt="O‘qituvchi tajribani sinfga tushuntirmoqda"
              width={768}
              height={432}
              sizes="(min-width: 1024px) 360px, 50vw"
              className="aspect-[4/5] h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
