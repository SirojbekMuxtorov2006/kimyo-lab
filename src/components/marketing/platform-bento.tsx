import Image from "next/image";
import { ArrowUpRight, Atom, BookMarked, Languages, ShieldCheck, Table2, FlaskConical } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/shared/reveal";

const card =
  "group relative overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.04] backdrop-blur-sm transition-colors duration-500 hover:border-white/20";

function CardLabel({ icon: Icon, children, tone }: { icon: typeof Atom; children: React.ReactNode; tone: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-white/60">
      <span className={`flex size-7 items-center justify-center rounded-lg bg-gradient-to-br ${tone} text-white`}>
        <Icon className="size-3.5" aria-hidden="true" />
      </span>
      {children}
    </span>
  );
}

export function PlatformBento() {
  return (
    <section id="vositalar" className="night-lab relative scroll-mt-20 overflow-hidden py-20 text-white lg:py-28">
      <div className="pointer-events-none absolute inset-0 bg-grid-dark [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" aria-hidden="true" />

      <div className="container-page relative">
        <Reveal className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[12.5px] font-semibold text-cyan-200">
            Bitta platformada
          </span>
          <h2 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-[52px]">
            Kimyo darsi uchun{" "}
            <span className="bg-gradient-to-r from-fuchsia-300 via-violet-200 to-cyan-300 bg-clip-text text-transparent">
              hamma narsa
            </span>
          </h2>
          <p className="mt-4 text-[15.5px] leading-relaxed text-slate-300 sm:text-lg">
            Laboratoriya, davriy jadval va 3D molekulalar — bir-biriga bog‘langan, o‘zbek tilida va brauzerda.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-4 md:grid-cols-6 lg:gap-5">
          {/* Virtual lab — hero tile */}
          <Reveal className="md:col-span-6 lg:col-span-4 lg:row-span-2">
            <Link href="/virtual-lab" className={`${card} flex h-full flex-col`}>
              <div className="flex items-start justify-between gap-4 p-7 pb-0 lg:p-8 lg:pb-0">
                <div>
                  <CardLabel icon={FlaskConical} tone="from-violet-500 to-fuchsia-500">Virtual laboratoriya</CardLabel>
                  <h3 className="mt-4 text-2xl font-bold tracking-tight lg:text-[28px]">Haqiqiy tajriba ketma-ketligi</h3>
                  <p className="mt-2 max-w-md text-[14.5px] leading-relaxed text-slate-300">
                    Idish tanlash, reaktiv qo‘shish, qizdirish va kuzatish — har qadamda maslahat va izoh bilan.
                  </p>
                </div>
                <ArrowUpRight className="size-6 shrink-0 text-white/40 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" aria-hidden="true" />
              </div>
              <div className="relative mt-7 flex-1 overflow-hidden pl-7 lg:pl-8">
                <div className="h-full overflow-hidden rounded-tl-2xl border-l border-t border-white/10">
                  <Image
                    src="/images/product/virtual-lab.jpg"
                    alt="Virtual laboratoriya interfeysi"
                    width={2880}
                    height={1720}
                    sizes="(min-width: 1024px) 760px, 100vw"
                    className="h-full w-full object-cover object-left-top transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
              </div>
            </Link>
          </Reveal>

          {/* 3D molecules */}
          <Reveal className="md:col-span-3 lg:col-span-2" delay={0.06}>
            <Link href="/molecules" className={`${card} flex h-full flex-col`}>
              <div className="p-7 pb-0">
                <CardLabel icon={Atom} tone="from-cyan-400 to-blue-500">3D molekulalar</CardLabel>
                <h3 className="mt-4 text-xl font-bold tracking-tight">Aylantiring va o‘rganing</h3>
              </div>
              <div className="relative mt-5 flex-1 overflow-hidden">
                <Image
                  src="/images/product/molecule-3d.jpg"
                  alt="Suv molekulasining 3D modeli"
                  width={1400}
                  height={1200}
                  sizes="(min-width: 1024px) 380px, 50vw"
                  className="h-56 w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120f33]/70 via-transparent to-transparent" />
              </div>
            </Link>
          </Reveal>

          {/* Safety */}
          <Reveal className="md:col-span-3 lg:col-span-2" delay={0.12}>
            <div className={`${card} h-full p-7`}>
              <CardLabel icon={ShieldCheck} tone="from-emerald-400 to-teal-500">Xavfsiz</CardLabel>
              <p className="mt-6 text-5xl font-extrabold tracking-tight">
                0<span className="text-emerald-300">%</span>
              </p>
              <p className="mt-1 text-[15px] font-semibold">xavf va reaktiv sarfi</p>
              <p className="mt-2 text-[14px] leading-relaxed text-slate-300">
                Kislota, ishqor va qizdirish tajribalari — kuyish va zaharlanish xavfisiz, istalgancha takrorlanadi.
              </p>
            </div>
          </Reveal>

          {/* Periodic table */}
          <Reveal className="md:col-span-6 lg:col-span-4" delay={0.06}>
            <Link href="/periodic-table" className={`${card} grid h-full items-center gap-6 p-7 lg:grid-cols-[0.8fr_1.2fr] lg:p-8`}>
              <div>
                <CardLabel icon={Table2} tone="from-amber-400 to-orange-500">Davriy jadval</CardLabel>
                <h3 className="mt-4 text-xl font-bold tracking-tight lg:text-2xl">Elementlar bir qarashda</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-slate-300">
                  Qidiruv, toifalar bo‘yicha filtr va har bir element haqida qisqa ma’lumot.
                </p>
              </div>
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-white">
                <Image
                  src="/images/product/periodic-table.jpg"
                  alt="Interaktiv davriy jadval"
                  width={2480}
                  height={740}
                  sizes="(min-width: 1024px) 480px, 100vw"
                  className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </div>
            </Link>
          </Reveal>

          {/* Languages + journal */}
          <Reveal className="md:col-span-3 lg:col-span-2" delay={0.12}>
            <div className={`${card} h-full p-7`}>
              <CardLabel icon={Languages} tone="from-blue-500 to-indigo-600">Uch tilda</CardLabel>
              <div className="mt-6 flex gap-2">
                {["O‘zbek", "Русский", "English"].map((l) => (
                  <span key={l} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[13px] font-medium">
                    {l}
                  </span>
                ))}
              </div>
              <p className="mt-4 text-[14px] leading-relaxed text-slate-300">
                Interfeys va izohlar o‘quvchiga qulay tilda.
              </p>
            </div>
          </Reveal>
          <Reveal className="md:col-span-3 lg:col-span-6" delay={0.08}>
            <div className={`${card} flex h-full flex-col items-start justify-between gap-5 p-7 sm:flex-row sm:items-center lg:px-8`}>
              <div className="flex items-start gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-lg shadow-violet-500/30">
                  <BookMarked className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-bold tracking-tight">Shaxsiy kabinet va tajriba jurnali</h3>
                  <p className="mt-1 text-[14px] leading-relaxed text-slate-300">
                    Hisob yarating — bajarilgan reaksiyalar, ballar va xatolar saqlanadi, o‘sishingizni kuzatasiz.
                  </p>
                </div>
              </div>
              <Link
                href="/register"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-[14px] font-semibold text-violet-700 transition-transform hover:-translate-y-0.5"
              >
                Bepul hisob ochish
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
