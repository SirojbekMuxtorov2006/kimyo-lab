import type { Metadata } from "next";
import { GraduationCapIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/shared/page-hero";
import { QuizHub } from "@/components/quiz/quiz-hub";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SecondaryPages.exams");
  return {
    title: `${t("title")} | KimyoLab`,
    description: t("description"),
  };
}

export default async function ExamsPage() {
  const t = await getTranslations("SecondaryPages.exams");
  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
        icon={GraduationCapIcon}
      />
      <div className="container-page py-12">
        <QuizHub />
      </div>
    </>
  );
}
