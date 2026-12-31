import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AccountDashboard } from "@/components/account/account-dashboard";
import { PanelShell } from "@/components/account/panel-shell";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account");
  return { title: t("title"), description: t("description"), robots: { index: false, follow: false } };
}

export default function AccountPage() {
  return (
    <PanelShell role="student">
      <AccountDashboard />
    </PanelShell>
  );
}
