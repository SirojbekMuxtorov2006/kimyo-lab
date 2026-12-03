"use client";

import { useTranslations } from "next-intl";
import { FlaskConicalIcon, MailIcon, MapPinIcon, SendIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/lib/constants/site";

export function PublicFooter() {
  const t = useTranslations("FooterV2");

  const platformLinks = [
    { label: t("links.lab"), href: "/virtual-lab" },
    { label: t("links.ai"), href: "/ai-tutor" },
    { label: t("links.molecules"), href: "/molecules" },
    { label: t("links.periodic"), href: "/periodic-table" },
    { label: t("links.library"), href: "/library" },
    { label: t("links.tools"), href: "/tools" },
  ];

  const educationLinks = [
    { label: t("links.courses"), href: "/courses" },
    { label: t("links.quizzes"), href: "/quizzes" },
    { label: t("links.dashboard"), href: "/dashboard" },
    { label: t("links.leaderboard"), href: "/leaderboard" },
    { label: t("links.teachers"), href: "/for-teachers" },
    { label: t("links.schools"), href: "/for-schools" },
  ];

  const companyLinks = [
    { label: t("links.pricing"), href: "/pricing" },
    { label: t("links.about"), href: "/about" },
    { label: t("links.faq"), href: "/faq" },
    { label: t("links.contact"), href: "/contact" },
    { label: t("links.privacy"), href: "/privacy" },
    { label: t("links.terms"), href: "/terms" },
  ];

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#071638] text-slate-300">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -bottom-28 left-1/4 h-72 w-96 rounded-full bg-[#713CF4]/15 blur-[110px]" />
        <div className="absolute -top-24 right-1/4 h-64 w-80 rounded-full bg-[#20D7F5]/10 blur-[110px]" />
      </div>

      <div className="container-page relative grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#20D7F5] via-[#2563EB] to-[#713CF4] p-[1px] shadow-[0_0_24px_-6px_rgba(32,215,245,0.6)]">
              <span className="flex size-full items-center justify-center rounded-[11px] bg-[#091A40]">
                <FlaskConicalIcon className="size-5 text-[#20D7F5]" aria-hidden="true" />
              </span>
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[18px] font-black tracking-tight text-white">
                Kimyo<span className="text-[#20D7F5]">Lab</span>
              </span>
              <span className="mt-0.5 text-[10px] font-medium text-slate-400">
                {t("subtitle")}
              </span>
            </span>
          </Link>
          <p className="max-w-sm text-sm leading-relaxed text-slate-400">
            {t("description")}
          </p>
          <div className="space-y-1.5 text-xs text-slate-400">
            <p className="flex items-center gap-2">
              <MapPinIcon className="size-3.5 text-[#20D7F5]" aria-hidden="true" /> {t("location")}
            </p>
            <p className="flex items-center gap-2">
              <MailIcon className="size-3.5 text-[#20D7F5]" aria-hidden="true" />
              <a href={`mailto:${siteConfig.email}`} className="hover:text-white">
                {siteConfig.email}
              </a>
            </p>
            <p className="flex items-center gap-2">
              <SendIcon className="size-3.5 text-[#20D7F5]" aria-hidden="true" />
              <a href="https://t.me/KimyoLabBot" target="_blank" rel="noreferrer" className="hover:text-white">
                {t("telegramBot")}
              </a>
            </p>
          </div>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">{t("colPlatform")}</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {platformLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-slate-400 transition-colors hover:text-[#20D7F5]">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">{t("colEducation")}</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {educationLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-slate-400 transition-colors hover:text-[#20D7F5]">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">{t("colCompany")}</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {companyLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-slate-400 transition-colors hover:text-[#20D7F5]">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-slate-400 sm:flex-row">
          <p>{t("copyright", { year: 2026 })}</p>
          <p className="text-slate-500">{t("madeFor")}</p>
        </div>
      </div>
    </footer>
  );
}
