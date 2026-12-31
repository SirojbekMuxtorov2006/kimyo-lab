"use client";

import { useTranslations } from "next-intl";
import { LayoutDashboardIcon, LibraryIcon, SettingsIcon, TrophyIcon, UserRoundIcon } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function DashboardSubnav() {
  const t = useTranslations("DashboardMenu");
  const pathname = usePathname();

  const items = [
    { href: "/dashboard", label: t("dashboard"), icon: LayoutDashboardIcon },
    { href: "/account/profile", label: t("profile"), icon: UserRoundIcon },
    { href: "/account/settings", label: t("settings"), icon: SettingsIcon },
    { href: "/leaderboard", label: t("leaderboard"), icon: TrophyIcon },
    { href: "/library", label: t("library"), icon: LibraryIcon },
  ] as const;

  return (
    <nav aria-label={t("ariaLabel")} className="flex gap-1.5 overflow-x-auto rounded-2xl border border-border/70 bg-card p-1.5 shadow-xs">
      {items.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all sm:text-[13px]",
              active
                ? "bg-primary/12 text-primary shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--primary)_35%,transparent)]"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
