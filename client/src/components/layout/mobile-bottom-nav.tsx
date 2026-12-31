"use client";

import { useTranslations } from "next-intl";
import { BotIcon, CheckSquareIcon, FlaskConicalIcon, HomeIcon, LayoutDashboardIcon } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function MobileBottomNav() {
  const t = useTranslations("MobileNav");
  const pathname = usePathname();

  const mobileTabs = [
    { href: "/", label: t("home"), icon: HomeIcon },
    { href: "/virtual-lab", label: t("lab"), icon: FlaskConicalIcon },
    { href: "/ai-tutor", label: t("ai"), icon: BotIcon },
    { href: "/quizzes", label: t("quizzes"), icon: CheckSquareIcon },
    { href: "/dashboard", label: t("dashboard"), icon: LayoutDashboardIcon },
  ] as const;

  return (
    <nav
      aria-label={t("ariaLabel")}
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-[#0b1220]/95 px-2 pb-[max(0.4rem,env(safe-area-inset-bottom))] pt-1.5 shadow-[0_-12px_34px_-18px_rgba(0,0,0,0.6)] backdrop-blur-xl md:hidden"
    >
      <div className="grid grid-cols-5 gap-1">
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          const active = tab.href === "/" ? pathname === "/" : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[10.5px] font-bold transition-all duration-200 active:scale-95",
                active
                  ? "bg-gradient-to-br from-lime-400 to-lime-600 text-white shadow-[0_8px_20px_-8px_rgba(132,204,22,0.75)]"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <Icon className="size-[18px]" aria-hidden="true" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
