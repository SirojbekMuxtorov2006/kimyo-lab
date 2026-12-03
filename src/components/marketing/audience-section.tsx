import { useTranslations } from "next-intl";
import { ArrowRight, Building2, GraduationCap, Users } from "lucide-react";
import { Link } from "@/i18n/navigation";

export function AudienceSection() {
  const t = useTranslations("HomeV2.audience");

  const audiences = [
    {
      title: t("a1Title"),
      desc: t("a1Desc"),
      href: "/dashboard",
      cta: t("a1Cta"),
      icon: GraduationCap,
      gradient: "from-[#2563EB] to-[#20D7F5]",
    },
    {
      title: t("a2Title"),
      desc: t("a2Desc"),
      href: "/teacher",
      cta: t("a2Cta"),
      icon: Users,
      gradient: "from-[#713CF4] to-[#EC4899]",
    },
    {
      title: t("a3Title"),
      desc: t("a3Desc"),
      href: "/for-schools",
      cta: t("a3Cta"),
      icon: Building2,
      gradient: "from-[#10B981] to-[#06B6D4]",
    },
  ];

  return (
    <section id="kimlar-uchun" className="bg-background py-14 sm:py-20">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full bg-[#2563EB]/10 px-3.5 py-1 text-xs font-bold text-[#2563EB] dark:text-sky-300">
            {t("eyebrow")}
          </span>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
            {t("titleStart")}{" "}
            <span className="bg-gradient-to-r from-[#2563EB] to-[#713CF4] bg-clip-text text-transparent">
              {t("titleHighlight")}
            </span>
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {audiences.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.href}
                className="group flex flex-col justify-between rounded-3xl border border-[#DCE3F6] bg-card p-6 shadow-[0_14px_38px_-22px_rgba(7,22,56,0.18)] transition-all hover:-translate-y-1 hover:border-[#713CF4]/45 dark:border-border"
              >
                <div>
                  <span className={`flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br ${item.gradient} text-white shadow-md`}>
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-xl font-extrabold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                </div>
                <Link
                  href={item.href}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-[#2563EB] group-hover:text-[#713CF4]"
                >
                  {item.cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
