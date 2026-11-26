import { FlaskConicalIcon, MailIcon, MapPinIcon, SendIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/lib/constants/site";

const PLATFORM_LINKS = [
  { label: "Virtual Laboratoriya", href: "/virtual-lab" },
  { label: "AI Kimyo Ustoz", href: "/ai-tutor" },
  { label: "3D Molekula Studiyasi", href: "/molecules" },
  { label: "118 Element Davriy Jadvali", href: "/periodic-table" },
  { label: "Kalkulyator Pro & Ensiklopediya", href: "/tools" },
];

const EDUCATION_LINKS = [
  { label: "Kimyo Kurslari", href: "/courses" },
  { label: "DTM / BMB & Milliy Sertifikat", href: "/quizzes" },
  { label: "O‘quvchi Kabineti", href: "/dashboard" },
  { label: "O‘qituvchilar uchun", href: "/for-teachers" },
  { label: "Maktablar uchun", href: "/for-schools" },
];

const COMPANY_LINKS = [
  { label: "Tariflar & Pro Obuna", href: "/pricing" },
  { label: "Biz haqimizda", href: "/about" },
  { label: "Ko‘p so‘raladigan savollar", href: "/faq" },
  { label: "Aloqa", href: "/contact" },
  { label: "Maxfiylik siyosati", href: "/privacy" },
  { label: "Foydalanish shartlari", href: "/terms" },
];

export function PublicFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#071638] text-slate-300">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -bottom-28 left-1/4 h-72 w-96 rounded-full bg-[#713CF4]/15 blur-[110px]" />
        <div className="absolute -top-24 right-1/4 h-64 w-80 rounded-full bg-[#20D7F5]/10 blur-[110px]" />
      </div>

      <div className="container-page relative grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-12">
        {/* Brand column */}
        <div className="space-y-4 lg:col-span-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#20D7F5] via-[#2563EB] to-[#713CF4] p-[1px] shadow-[0_0_24px_-6px_rgba(32,215,245,0.6)]">
              <span className="flex size-full items-center justify-center rounded-[11px] bg-[#091A40]">
                <FlaskConicalIcon className="size-5 text-[#20D7F5]" />
              </span>
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[18px] font-black tracking-tight text-white">
                Kimyo<span className="text-[#20D7F5]">-Lab</span>
              </span>
              <span className="mt-0.5 text-[10px] font-medium text-slate-400">
                Chemistry Education Platform
              </span>
            </span>
          </Link>
          <p className="max-w-sm text-sm leading-relaxed text-slate-400">
            O‘zbekiston o‘quvchilari, abituriyentlari va o‘qituvchilari uchun zamonaviy AI kimyo ta’lim ekotizimi — virtual laboratoriya, 3D molekulalar va DTM/Olimpiada markazi.
          </p>
          <div className="space-y-1.5 text-xs text-slate-400">
            <p className="flex items-center gap-2">
              <MapPinIcon className="size-3.5 text-[#20D7F5]" /> {siteConfig.location}
            </p>
            <p className="flex items-center gap-2">
              <MailIcon className="size-3.5 text-[#20D7F5]" />
              <a href={`mailto:${siteConfig.email}`} className="hover:text-white">
                {siteConfig.email}
              </a>
            </p>
            <p className="flex items-center gap-2">
              <SendIcon className="size-3.5 text-[#20D7F5]" />
              <a href="https://t.me/KimyoLabBot" target="_blank" rel="noreferrer" className="hover:text-white">
                Telegram Bot: @KimyoLabBot
              </a>
            </p>
          </div>
        </div>

        {/* Platform */}
        <div className="lg:col-span-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Platforma</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {PLATFORM_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-slate-400 transition-colors hover:text-[#20D7F5]">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Education */}
        <div className="lg:col-span-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Ta’lim & Imtihonlar</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {EDUCATION_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-slate-400 transition-colors hover:text-[#20D7F5]">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Company */}
        <div className="lg:col-span-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Kompaniya</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {COMPANY_LINKS.map((link) => (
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
          <p>© 2026 Kimyo-Lab · Molarya UZ. Barcha huquqlar himoyalangan.</p>
          <p className="text-slate-500">O‘zbekiston kimyo ta’limi uchun ishlab chiqilgan</p>
        </div>
      </div>
    </footer>
  );
}
