import type { Metadata } from "next";
import { FlameIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/shared/page-hero";
import { ReactionEncyclopediaTool } from "@/components/tools/reaction-encyclopedia-tool";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SecondaryPages.reactions");
  return {
    title: `${t("title")} | KimyoLab`,
    description: t("description"),
  };
}

export default async function ReactionsPage() {
  const t = await getTranslations("SecondaryPages.reactions");
  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
        icon={FlameIcon}
      />
      <div className="container-page py-12">
        <ReactionEncyclopediaTool />
      </div>
    </>
  );
}
