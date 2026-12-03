import type { Metadata } from "next";
import { BrainCircuitIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/shared/page-hero";
import { InteractiveAiTutor } from "@/components/ai-tutor/interactive-ai-tutor";
import { StoichiometryGasTool } from "@/components/tools/stoichiometry-gas-tool";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SecondaryPages.aiSolver");
  return {
    title: `${t("title")} | KimyoLab`,
    description: t("description"),
  };
}

export default async function AiSolverPage() {
  const t = await getTranslations("SecondaryPages.aiSolver");
  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
        icon={BrainCircuitIcon}
      />
      <div className="container-page space-y-10 py-12">
        <InteractiveAiTutor />
        <StoichiometryGasTool />
      </div>
    </>
  );
}
