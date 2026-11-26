import { GraduationCapIcon } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { QuizHub } from "@/components/quiz/quiz-hub";
import { quizzes } from "@/data/quizzes";

const questionCount = quizzes.reduce((sum, q) => sum + q.questions.length, 0);

export const metadata = {
  title: "Kimyo testlari — mavzular bo‘yicha viktorinalar | Molarya UZ",
  description: `${quizzes.length} ta mavzu bo‘yicha ${questionCount} ta savol: atom tuzilishi, kimyoviy bog‘lanish, reaksiyalar, kislota va asoslar, hisoblashlar, organik kimyo.`,
};

export default function QuizzesPage() {
  return (
    <>
      <PageHero
        eyebrow="Testlar"
        title="Bilimingizni sinab ko‘ring"
        description={`${quizzes.length} ta mavzu, ${questionCount} ta savol. Har bir javobdan keyin izoh ko‘rasiz, oxirida esa xatolaringiz tahlil qilinadi.`}
        icon={GraduationCapIcon}
      />
      <div className="container-page py-12 sm:py-16">
        <QuizHub />
      </div>
    </>
  );
}
