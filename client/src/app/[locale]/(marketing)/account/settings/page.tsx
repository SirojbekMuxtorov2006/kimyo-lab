import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SettingsView } from "@/components/account/settings-view";
import { PanelShell } from "@/components/account/panel-shell";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SettingsPage");
  return { title: t("title"), description: t("description"), robots: { index: false, follow: false } };
}

export default function AccountSettingsPage() {
  return (
    <PanelShell role="student">
      <SettingsView />
    </PanelShell>
  );
}
