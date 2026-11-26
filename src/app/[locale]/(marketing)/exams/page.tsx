import { GraduationCapIcon } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { QuizHub } from "@/components/quiz/quiz-hub";

export default function ExamsPage() {
  return (
    <>
      <PageHero
        eyebrow="DTM / BMB & Milliy Sertifikat"
        title="Imtihon va Sertifikat Tayyorgarlik Markazi"
        description="Vaqtli mock imtihonlar, A+ / A / B+ baholash tizimi, xatolar tahlili va har bir savol uchun ilmiy izohlar."
        icon={GraduationCapIcon}
      />
      <div className="container-page py-12">
        <QuizHub />
      </div>
    </>
  );
}
