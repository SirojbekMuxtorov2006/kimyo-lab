import { TrophyIcon } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { QuizHub } from "@/components/quiz/quiz-hub";

export default function OlympiadPage() {
  return (
    <>
      <PageHero
        eyebrow="Chemistry Olympiad Arena"
        title="Kimyo Olimpiada Arenasi"
        description="Respublika, Mendeleyev va IChO darajasidagi murakkab termodinamika, kinetika va organik sintez masalalari."
        icon={TrophyIcon}
      />
      <div className="container-page py-12">
        <QuizHub />
      </div>
    </>
  );
}
