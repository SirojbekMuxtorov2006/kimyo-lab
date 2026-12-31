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
        "inline-flex size-10 items-center justify-center rounded-xl border border-border/80 bg-card/80 text-foreground shadow-none transition-colors hover:bg-muted",
        className
      )}
    >
      {mounted ? (
        isDark ? (
          <SunIcon className="size-4 text-amber-400" aria-hidden="true" />
        ) : (
          <MoonIcon className="size-4 text-primary" aria-hidden="true" />
        )
      ) : (
        <span className="size-4 rounded-full bg-muted" aria-hidden="true" />
      )}
    </button>
  );
}
