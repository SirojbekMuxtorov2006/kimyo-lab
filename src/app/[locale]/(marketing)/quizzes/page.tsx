import type { Metadata } from "next";
import { GraduationCapIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/shared/page-hero";
import { QuizHub } from "@/components/quiz/quiz-hub";
import { quizzes } from "@/data/quizzes";

const questionCount = quizzes.reduce((sum, q) => sum + q.questions.length, 0);

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SecondaryPages.quizzes");
  return {
    title: t("metaTitle"),
    description: t("description", { topics: quizzes.length, questions: questionCount }),
  };
}

export default async function QuizzesPage() {
  const t = await getTranslations("SecondaryPages.quizzes");
  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description", { topics: quizzes.length, questions: questionCount })}
        icon={GraduationCapIcon}
      />
      <div className="container-page py-12 sm:py-16">
        <QuizHub />
      </div>
    </>
  );
}
