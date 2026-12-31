import { LogoMark } from "@/components/shared/logo";
import { useTranslations } from "next-intl";
import { ArrowLeftIcon } from "lucide-react";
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
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-[#080d1a] text-white">
      {/* Deep-space aurora backdrop */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(46rem_30rem_at_12%_0%,rgba(132,204,22,0.24),transparent_62%),radial-gradient(42rem_28rem_at_92%_8%,rgba(59,130,246,0.28),transparent_64%),radial-gradient(40rem_28rem_at_60%_108%,rgba(139,92,246,0.3),transparent_68%)]"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-70" aria-hidden="true" />
      <span className="pointer-events-none absolute left-[8%] top-[22%] hidden size-40 art-float rounded-full border border-lime-300/15 lg:block" aria-hidden="true" />
      <span className="pointer-events-none absolute right-[10%] top-[18%] hidden size-24 art-float rounded-full border border-sky-300/20 [animation-delay:1.6s] lg:block" aria-hidden="true" />
      <span className="pointer-events-none absolute bottom-[12%] right-[18%] hidden size-16 rotate-45 art-float rounded-2xl border border-violet-300/20 [animation-delay:0.8s] lg:block" aria-hidden="true" />

      <header className="relative z-10 flex items-center justify-between gap-3 px-5 py-5 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-xl transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-lime-400"
          aria-label={`${tCommon("home")} — Fanxona`}
        >
          <LogoMark />
          <span className="text-[18px] font-black tracking-tight text-white">
            Fan<span className="text-lime-300">xona</span>
          </span>
        </Link>
        <div className="flex items-center gap-2 text-white">
          <LocaleSwitcher short className="border-white/15 bg-white/5 text-white hover:bg-white/15 [&_svg]:text-slate-300" />
          <ThemeToggle className="border-white/15 bg-white/10 text-white hover:bg-white/20" />
        </div>
      </header>

      <main id="main" className="relative z-10 flex flex-1 items-center justify-center px-4 pb-14 pt-4 sm:px-8">
        {children}
      </main>

      <footer className="relative z-10 pb-6 text-center">
        <Link
          href="/"
          className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[13px] font-semibold text-slate-300 backdrop-blur transition-colors hover:bg-white/10 hover:text-white"
        >
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          {tCommon("back")}
        </Link>
      </footer>
    </div>
  );
}
