import { BrainCircuitIcon } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { InteractiveAiTutor } from "@/components/ai-tutor/interactive-ai-tutor";
import { StoichiometryGasTool } from "@/components/tools/stoichiometry-gas-tool";

export default function AiSolverPage() {
  return (
    <>
      <PageHero
        eyebrow="AI Chemistry Solver"
        title="Kimyo Masalalarini Sun’iy Intellekt Bilan Yeching"
        description="Matn, formula yoki rasm yuklang — bosqichma-bosqich tushuntirish va deterministik kimyo hisob-kitoblarini darhol oling."
        icon={BrainCircuitIcon}
      />
      <div className="container-page space-y-10 py-12">
        <InteractiveAiTutor />
        <StoichiometryGasTool />
      </div>
    </>
  );
}
