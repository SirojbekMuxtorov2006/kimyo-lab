"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { MoonIcon, SunIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const t = useTranslations();

  const isDark = mounted && resolvedTheme === "dark";
  const label = mounted ? (isDark ? t("Common.light") : t("Common.dark")) : t("Common.theme");

  return (
    <button
      type="button"
      aria-label={`${t("A11y.toggleTheme")}: ${label}`}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-slate-100 transition-colors hover:bg-white/20 hover:text-[#20D7F5]",
        className
      )}
    >
      {mounted ? (
        isDark ? (
          <SunIcon className="size-4 text-amber-300" aria-hidden="true" />
        ) : (
          <MoonIcon className="size-4 text-cyan-200" aria-hidden="true" />
        )
      ) : (
        <span className="size-4 rounded-full bg-white/20" aria-hidden="true" />
      )}
    </button>
  );
}
