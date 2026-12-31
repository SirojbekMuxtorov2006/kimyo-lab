import type { Metadata } from "next";
import {
  ActivityIcon,
  Building2Icon,
  CreditCardIcon,
  DatabaseIcon,
  FileCheck2Icon,
  ShieldIcon,
  UsersIcon,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHero } from "@/components/shared/page-hero";
import { AccountDashboard } from "@/components/account/account-dashboard";
import { PanelShell } from "@/components/account/panel-shell";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SecondaryPages.admin");
  return {
    title: `${t("title")} | Fanxona`,
    description: t("description"),
  };
}

export default async function AdminPage() {
  const t = await getTranslations("SecondaryPages.admin");
  const tc = await getTranslations("SecondaryPages.adminCards");

  const adminModules = [
    { title: tc("c1Title"), desc: tc("c1Desc"), icon: UsersIcon, badge: "RBAC", href: "/account" },
    { title: tc("c2Title"), desc: tc("c2Desc"), icon: Building2Icon, badge: "B2B", href: "/for-schools" },
    { title: tc("c3Title"), desc: tc("c3Desc"), icon: CreditCardIcon, badge: "Click/Payme/Uzum", href: "/pricing" },
    { title: tc("c4Title"), desc: tc("c4Desc"), icon: DatabaseIcon, badge: "118 Elements", href: "/reactions" },
    { title: tc("c5Title"), desc: tc("c5Desc"), icon: FileCheck2Icon, badge: "Events", href: "/leaderboard" },
    { title: tc("c6Title"), desc: tc("c6Desc"), icon: ActivityIcon, badge: "Live", href: "/dashboard" },
  ];

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
        icon={ShieldIcon}
      />
      <PanelShell role="admin">
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {adminModules.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.href}
                  href={mod.href}
                  className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#0d1220] to-[#8bc540] text-[#b0d97a] shadow-sm">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-primary">
                      {mod.badge}
                    </span>
                  </div>
                  <div className="mt-4">
                    <h2 className="text-sm font-bold text-foreground group-hover:text-primary">{mod.title}</h2>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{mod.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
          <AccountDashboard />
        </div>
      </PanelShell>
    </>
  );
}
