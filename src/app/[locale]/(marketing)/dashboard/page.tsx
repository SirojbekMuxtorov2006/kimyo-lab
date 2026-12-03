import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { StudentDashboardPreview } from "@/components/marketing/student-dashboard-preview";
import { AccountDashboard } from "@/components/account/account-dashboard";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("DashboardMenu");
  return {
    title: `${t("dashboard")} | KimyoLab`,
    description: t("readySubtitle"),
  };
}

export default function DashboardPage() {
  return (
    <div className="space-y-6 pb-12">
      <StudentDashboardPreview />
      <AccountDashboard />
    </div>
  );
}
