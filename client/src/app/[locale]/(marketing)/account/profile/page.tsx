import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ProfileView } from "@/components/account/profile-view";
import { PanelShell } from "@/components/account/panel-shell";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("ProfilePage");
  return { title: t("title"), description: t("description"), robots: { index: false, follow: false } };
}

export default function AccountProfilePage() {
  return (
    <PanelShell role="student">
      <ProfileView />
    </PanelShell>
  );
}
