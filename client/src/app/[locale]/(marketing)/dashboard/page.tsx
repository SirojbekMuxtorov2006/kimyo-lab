import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AccountDashboard } from "@/components/account/account-dashboard";
import { PanelShell } from "@/components/account/panel-shell";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("DashboardMenu");
  return {
    title: `${t("dashboard")} | Fanxona`,
    description: t("readySubtitle"),
  };
}

export default function DashboardPage() {
  return (
    <PanelShell role="student">
      <AccountDashboard />
    </PanelShell>
  );
}
