import type { Metadata } from "next";
import { WrenchIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/shared/page-hero";
import { ToolsHub } from "@/components/tools/tools-hub";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SecondaryPages.tools");
  return {
    title: t("metaTitle"),
    description: t("metaDesc"),
  };
}

export default async function ToolsPage() {
  const t = await getTranslations("SecondaryPages.tools");
  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
        icon={WrenchIcon}
      />
      <div className="container-page py-10 sm:py-14">
        <ToolsHub />
      </div>
    </>
  );
}
