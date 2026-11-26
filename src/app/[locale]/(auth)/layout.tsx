import { useTranslations } from "next-intl";
import { ArrowLeftIcon, FlaskConicalIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const tCommon = useTranslations("Common");

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-gradient-to-b from-[#071638] via-[#091A40] to-[#0B1F4D]">
      {/* Futuristic neon ambient glow */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-24 top-10 h-96 w-96 rounded-full bg-[#713CF4]/25 blur-[130px]" />
        <div className="absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-[#20D7F5]/20 blur-[130px]" />
      </div>

      <header className="relative z-10 flex items-center justify-between gap-3 px-5 py-4 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-xl transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-cyan-400"
          aria-label={`${tCommon("home")} — Kimyo-Lab`}
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#20D7F5] via-[#2563EB] to-[#713CF4] p-[1px]">
            <span className="flex size-full items-center justify-center rounded-[10px] bg-[#091A40]">
              <FlaskConicalIcon className="size-4 text-[#20D7F5]" />
            </span>
          </span>
          <span className="text-[17px] font-black tracking-tight text-white">
            Kimyo<span className="text-[#20D7F5]">-Lab</span>
          </span>
        </Link>
        <div className="flex items-center gap-2 text-white">
          <LocaleSwitcher short />
          <ThemeToggle />
        </div>
      </header>

      <main id="main" className="relative z-10 flex flex-1 items-center justify-center px-4 pb-16 pt-4 sm:px-8">
        {children}
      </main>

      <footer className="relative z-10 pb-6 text-center">
        <Link
          href="/"
          className="mx-auto inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-[13px] font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          {tCommon("back")}
        </Link>
      </footer>
    </div>
  );
}
