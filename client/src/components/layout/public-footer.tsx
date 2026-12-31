import { LogoMark } from "@/components/shared/logo";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowUpRightIcon, CameraIcon, MailIcon, MapPinIcon, PlayIcon, SendIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/lib/constants/site";
import { asLang } from "@/lib/science/i18n";
import { NewsletterForm } from "./newsletter-form";

const EXTRA = {
  uz: { reference: "Ma’lumotnoma", solubility: "Eruvchanlik jadvali", constructor: "Reaksiya konstruktori", help: "Yordam", reactions: "Reaksiyalar katalogi", tasks: "Masalalar", handbook: "Qo‘llanma" },
  ru: { reference: "Справочник", solubility: "Таблица растворимости", constructor: "Конструктор реакций", help: "Помощь", reactions: "Каталог реакций", tasks: "Задачи", handbook: "Лабораторный справочник" },
  en: { reference: "Reference", solubility: "Solubility table", constructor: "Reaction constructor", help: "Help", reactions: "Reaction catalogue", tasks: "Study tasks", handbook: "Lab handbook" },
};

const COLUMN_STYLES = [
  { dot: "bg-lime-400", hover: "hover:text-lime-300" },
  { dot: "bg-sky-400", hover: "hover:text-sky-300" },
  { dot: "bg-violet-400", hover: "hover:text-violet-300" },
  { dot: "bg-rose-400", hover: "hover:text-rose-300" },
];

export async function PublicFooter() {
  const t = await getTranslations("FooterV2");
  const tNewsletter = await getTranslations("Footer.newsletter");
  const x = EXTRA[asLang(await getLocale())];

  const platformLinks = [
    { label: t("links.lab"), href: "/virtual-lab" },
    { label: t("links.ai"), href: "/ai-tutor" },
    { label: t("links.molecules"), href: "/molecules" },
    { label: t("links.periodic"), href: "/periodic-table" },
    { label: t("links.library"), href: "/library" },
    { label: t("links.tools"), href: "/tools" },
    { label: x.reference, href: "/reference" },
    { label: x.reactions, href: "/reactions" },
    { label: x.tasks, href: "/tasks" },
    { label: x.handbook, href: "/handbook" },
    { label: x.solubility, href: "/solubility-table" },
    { label: x.constructor, href: "/constructor" },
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
    { label: x.help, href: "/help" },
    { label: t("links.contact"), href: "/contact" },
    { label: t("links.privacy"), href: "/privacy" },
    { label: t("links.terms"), href: "/terms" },
  ];

  const columns = [
    { title: t("colPlatform"), links: platformLinks, hrefBase: "platform" },
    { title: t("colEducation"), links: educationLinks, hrefBase: "education" },
    { title: t("colCompany"), links: companyLinks, hrefBase: "company" },
  ];

  const socials = [
    { label: "Telegram", href: siteConfig.social.telegram, icon: SendIcon },
    { label: "Instagram", href: siteConfig.social.instagram, icon: CameraIcon },
    { label: "YouTube", href: siteConfig.social.youtube, icon: PlayIcon },
  ];

  return (
    <footer className="relative overflow-hidden bg-[#0b1220] text-slate-300">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(42rem_26rem_at_4%_0%,rgba(132,204,22,0.26),transparent_66%),radial-gradient(38rem_24rem_at_96%_10%,rgba(59,130,246,0.22),transparent_66%),radial-gradient(34rem_22rem_at_55%_110%,rgba(139,92,246,0.2),transparent_70%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-60" aria-hidden="true" />
      <div className="relative h-1 bg-gradient-to-r from-lime-400 via-sky-500 to-violet-500" aria-hidden="true" />

      <div className="container-page relative">
        <div className="grid gap-6 border-b border-white/10 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-12">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-lime-300/25 bg-lime-300/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-lime-300">
              <span className="size-1.5 rounded-full bg-lime-300" aria-hidden="true" />
              {t("colPlatform")}
            </span>
            <h2 className="mt-4 max-w-xl text-balance text-2xl font-black tracking-tight text-white sm:text-3xl">
              {tNewsletter("title")}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-400">{tNewsletter("description")}</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-md sm:p-5">
            <NewsletterForm />
            <p className="mt-3 text-xs leading-relaxed text-slate-400">{tNewsletter("consent")}</p>
          </div>
        </div>

        <div className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-5 lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5 rounded-xl">
              <LogoMark className="size-10" />
              <span className="flex flex-col leading-none">
                <span className="text-[19px] font-black tracking-tight text-white">
                  Fan<span className="text-lime-300">xona</span>
                </span>
                <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  {t("subtitle")}
                </span>
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-slate-400">{t("description")}</p>
            <div className="space-y-2.5 text-[13px] text-slate-400">
              <p className="flex items-center gap-2.5">
                <MapPinIcon className="size-4 text-lime-300" aria-hidden="true" /> {t("location")}
              </p>
              <p className="flex items-center gap-2.5">
                <MailIcon className="size-4 text-sky-300" aria-hidden="true" />
                <a href={`mailto:${siteConfig.email}`} className="transition-colors hover:text-white">
                  {siteConfig.email}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <SendIcon className="size-4 text-violet-300" aria-hidden="true" />
                <a href={siteConfig.social.telegram} target="_blank" rel="noreferrer" className="transition-colors hover:text-white">
                  {t("telegramBot")}
                </a>
              </p>
            </div>
            <div className="flex items-center gap-2 pt-1">
              {socials.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="grid size-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition-all duration-200 hover:-translate-y-1 hover:border-lime-300/40 hover:bg-lime-300/15 hover:text-lime-200"
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>

          {columns.map((column, columnIndex) => (
            <div key={column.hrefBase} className="lg:col-span-2 xl:col-span-2">
              <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-white">
                <span className={`size-1.5 rounded-full ${COLUMN_STYLES[columnIndex].dot}`} aria-hidden="true" />
                {column.title}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {column.links.map((link) => (
                  <li key={`${column.hrefBase}-${link.href}`}>
                    <Link
                      href={link.href}
                      className={`group inline-flex items-center gap-1.5 text-slate-400 transition-all duration-200 hover:translate-x-1 ${COLUMN_STYLES[columnIndex].hover}`}
                    >
                      {link.label}
                      <ArrowUpRightIcon className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="lg:col-span-2">
            <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-white">
              <span className="size-1.5 rounded-full bg-amber-400" aria-hidden="true" />
              {t("colCompany")}
            </h3>
            <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs font-bold text-white">UZ · RU · EN</p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{t("madeFor")}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-5 text-xs text-slate-400 sm:flex-row">
          <p>{t("copyright", { year: 2026 })}</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="transition-colors hover:text-white">{t("links.privacy")}</Link>
            <span className="size-1 rounded-full bg-slate-600" aria-hidden="true" />
            <Link href="/terms" className="transition-colors hover:text-white">{t("links.terms")}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
