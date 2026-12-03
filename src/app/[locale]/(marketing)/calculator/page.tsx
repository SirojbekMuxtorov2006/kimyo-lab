import type { Metadata } from "next";
import { CalculatorIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/shared/page-hero";
import { ToolsHub } from "@/components/tools/tools-hub";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SecondaryPages.calculator");
  return {
    title: `${t("title")} | KimyoLab`,
    description: t("description"),
  };
}

export default async function CalculatorPage() {
  const t = await getTranslations("SecondaryPages.calculator");
  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
        icon={CalculatorIcon}
      />
      <div className="container-page py-12">
        <ToolsHub />
      </div>
    </>
  );
}
