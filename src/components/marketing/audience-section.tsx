import { ArrowRight, Building2, GraduationCap, Users } from "lucide-react";
import { Link } from "@/i18n/navigation";

const AUDIENCES = [
  {
    title: "O‘quvchilar va Abituriyentlar",
    desc: "Virtual tajribalar, 3D molekulalar, AI Ustoz va DTM/Milliy Sertifikat mock testlari orqali tez va oson o‘zlashtiring.",
    href: "/dashboard",
    cta: "O‘quvchi kabineti",
    icon: GraduationCap,
    gradient: "from-[#2563EB] to-[#20D7F5]",
  },
  {
    title: "Kimyo O‘qituvchilari",
    desc: "Sinflar yarating, katta ekranda namoyish rejimida dars o‘ting, avtomatik baholash va progress hisobotlarini oling.",
    href: "/teacher",
    cta: "Teacher LMS paneli",
    icon: Users,
    gradient: "from-[#713CF4] to-[#EC4899]",
  },
  {
    title: "Maktablar va O‘quv Markazlari",
    desc: "Reaktiv va jihoz xarajatlarisiz barcha sinflar uchun zamonaviy raqamli kimyo kabineti va yagona boshqaruv.",
    href: "/for-schools",
    cta: "Maktablar uchun yechim",
    icon: Building2,
    gradient: "from-[#10B981] to-[#06B6D4]",
  },
];

export function AudienceSection() {
  return (
    <section id="kimlar-uchun" className="bg-background py-14 sm:py-20">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full bg-[#2563EB]/10 px-3.5 py-1 text-xs font-bold text-[#2563EB] dark:text-sky-300">
            Kimlar uchun?
          </span>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
            Bitta laboratoriya.{" "}
            <span className="bg-gradient-to-r from-[#2563EB] to-[#713CF4] bg-clip-text text-transparent">
              Turli ehtiyojlar.
            </span>
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {AUDIENCES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="group flex flex-col justify-between rounded-3xl border border-[#DCE3F6] bg-card p-6 shadow-[0_14px_38px_-22px_rgba(7,22,56,0.18)] transition-all hover:-translate-y-1 hover:border-[#713CF4]/45 dark:border-border"
              >
                <div>
                  <span className={`flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br ${item.gradient} text-white shadow-md`}>
                    <Icon className="size-6" />
                  </span>
                  <h3 className="mt-5 text-xl font-extrabold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                </div>
                <Link
                  href={item.href}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-[#2563EB] group-hover:text-[#713CF4]"
                >
                  {item.cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
