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
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-[#071638]/95 px-2 py-1.5 backdrop-blur-xl md:hidden"
    >
      <div className="grid grid-cols-5 gap-1">
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          const active = tab.href === "/" ? pathname === "/" : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10.5px] font-semibold transition-colors",
                active ? "bg-gradient-to-r from-[#2563EB]/30 to-[#713CF4]/35 text-[#20D7F5]" : "text-slate-300"
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
