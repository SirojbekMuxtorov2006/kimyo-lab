import type { Metadata } from "next";
import { TrophyIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/shared/page-hero";
import { QuizHub } from "@/components/quiz/quiz-hub";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SecondaryPages.olympiad");
  return {
    title: `${t("title")} | KimyoLab`,
    description: t("description"),
  };
}

export default async function OlympiadPage() {
  const t = await getTranslations("SecondaryPages.olympiad");
  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
        icon={TrophyIcon}
      />
      <div className="container-page py-12">
        <QuizHub />
      </div>
    </>
  );
}
