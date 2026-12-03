"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { AwardIcon, CrownIcon, Share2Icon, SparklesIcon, TrophyIcon } from "lucide-react";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { trackClientEvent } from "@/lib/analytics";
import { api } from "@/lib/api/client";
import type { LeaderboardEntry, LeagueTier } from "@/server/analytics";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { DashboardSubnav } from "./dashboard-subnav";
import { cn } from "@/lib/utils";

const REGIONS = [
  "",
  "Samarqand",
  "Toshkent",
  "Buxoro",
  "Farg‘ona",
  "Andijon",
  "Namangan",
  "Qashqadaryo",
  "Surxondaryo",
  "Xorazm",
  "Navoiy",
  "Jizzax",
  "Sirdaryo",
  "Qoraqalpog‘iston",
];

const LEAGUE_STYLES: Record<LeagueTier, string> = {
  bronze: "border-amber-700/30 bg-amber-600/10 text-amber-800 dark:text-amber-300",
  silver: "border-slate-400/35 bg-slate-400/15 text-slate-700 dark:text-slate-200",
  gold: "border-yellow-500/40 bg-yellow-400/15 text-yellow-800 dark:text-yellow-300",
  diamond: "border-cyan-500/40 bg-cyan-400/15 text-cyan-800 dark:text-cyan-200",
  master: "border-violet-500/45 bg-violet-500/15 text-violet-800 dark:text-violet-200",
};

export function LeaderboardView({ initialEntries }: { initialEntries: LeaderboardEntry[] }) {
  const t = useTranslations("Leaderboard");
  const tRoles = useTranslations("Account.roles");
  const regionId = React.useId();
  const [region, setRegion] = React.useState("");

  const query = useQuery({
    queryKey: ["leaderboard", region],
    queryFn: () =>
      api<{ entries: LeaderboardEntry[] }>(`/leaderboard${region ? `?region=${encodeURIComponent(region)}` : ""}`),
    initialData: region === "" ? { entries: initialEntries } : undefined,
  });

  const entries = query.data?.entries ?? [];
  const isPilot = entries.length < 100;

  function handleShare() {
    if (typeof window !== "undefined") {
      void navigator.clipboard?.writeText(window.location.href);
    }
    trackClientEvent("content_share", { surface: "leaderboard", region: region || "all" });
    toast.success(t("sharedToast"));
  }

  return (
    <div className="container-page space-y-6 py-10 sm:py-12">
      <DashboardSubnav />

      <div className="flex flex-wrap items-end justify-between gap-4 rounded-3xl border border-border/70 bg-card p-5 shadow-card">
        <search aria-label={t("regionFilterLabel")} className="w-full sm:w-72">
          <Label htmlFor={regionId} className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
            {t("regionFilterLabel")}
          </Label>
          <select
            id={regionId}
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
          >
            <option value="">{t("allRegions")}</option>
            {REGIONS.filter(Boolean).map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </search>

        <div className="flex flex-wrap items-center gap-2.5">
          {isPilot ? (
            <Badge variant="outline" className="gap-1.5 py-1">
              <SparklesIcon className="size-3.5 text-primary" aria-hidden="true" />
              {t("pilotBadge")}
            </Badge>
          ) : null}
          <Button type="button" variant="outline" size="sm" onClick={handleShare}>
            <Share2Icon className="size-4" aria-hidden="true" />
            {t("shareCta")}
          </Button>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-border/70 bg-card p-10 text-center shadow-card">
          <TrophyIcon className="size-10 text-amber-500" aria-hidden="true" />
          <h2 className="text-lg font-bold">{t("emptyTitle")}</h2>
          <p className="max-w-md text-sm text-muted-foreground">{t("emptyDesc")}</p>
          <Button asChild variant="accentGradient" className="mt-2">
            <Link href="/virtual-lab">{t("startLabCta")}</Link>
          </Button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-border/70 bg-card p-4 shadow-card sm:p-6">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">{t("title")}</caption>
            <thead className="border-b border-border/70 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <tr>
                <th scope="col" className="py-3 pr-3">{t("columns.rank")}</th>
                <th scope="col" className="py-3 pr-3">{t("columns.user")}</th>
                <th scope="col" className="py-3 pr-3">{t("columns.role")}</th>
                <th scope="col" className="py-3 pr-3">{t("columns.region")}</th>
                <th scope="col" className="py-3 pr-3 text-right">{t("columns.experiments")}</th>
                <th scope="col" className="py-3 pr-3 text-right">{t("columns.quizzes")}</th>
                <th scope="col" className="py-3 pr-3 text-right">{t("columns.xp")}</th>
                <th scope="col" className="py-3 text-right">{t("columns.league")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {entries.map((entry) => {
                const roleKey = entry.role as Parameters<typeof tRoles>[0];
                return (
                  <tr key={entry.userId} className="transition-colors hover:bg-muted/40">
                    <td className="py-3.5 pr-3 font-mono font-extrabold">
                      {entry.rank <= 3 ? (
                        <span className="inline-flex items-center gap-1 text-amber-500">
                          <CrownIcon className="size-4" aria-hidden="true" />#{entry.rank}
                        </span>
                      ) : (
                        `#${entry.rank}`
                      )}
                    </td>
                    <th scope="row" className="py-3.5 pr-3 font-bold text-foreground">
                      {entry.fullName}
                      {entry.grade ? <span className="ml-1.5 text-xs font-normal text-muted-foreground">· {entry.grade}</span> : null}
                    </th>
                    <td className="py-3.5 pr-3 text-muted-foreground">{tRoles(roleKey)}</td>
                    <td className="py-3.5 pr-3 text-muted-foreground">{entry.region ?? "—"}</td>
                    <td className="py-3.5 pr-3 text-right font-mono tabular-nums">{entry.experiments}</td>
                    <td className="py-3.5 pr-3 text-right font-mono tabular-nums">{entry.quizzes}</td>
                    <td className="py-3.5 pr-3 text-right font-mono font-bold tabular-nums text-primary">
                      {entry.xp.toLocaleString()}
                    </td>
                    <td className="py-3.5 text-right">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold",
                          LEAGUE_STYLES[entry.league]
                        )}
                      >
                        <AwardIcon className="size-3" aria-hidden="true" />
                        {t(`leagues.${entry.league}`)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
