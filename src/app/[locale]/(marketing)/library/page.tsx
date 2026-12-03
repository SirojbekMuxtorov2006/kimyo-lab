import type { Metadata } from "next";
import { BookOpenIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/shared/page-hero";
import { AcademyHubTool } from "@/components/tools/academy-hub-tool";
import { SubstancesEncyclopediaTool } from "@/components/tools/substances-encyclopedia-tool";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SecondaryPages.library");
  return {
    title: `${t("title")} | KimyoLab`,
    description: t("description"),
  };
}

export default async function LibraryPage() {
  const t = await getTranslations("SecondaryPages.library");
  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
        icon={BookOpenIcon}
      />
      <div className="container-page space-y-10 py-12">
        <AcademyHubTool />
        <SubstancesEncyclopediaTool />
      </div>
    </>
  );
}
