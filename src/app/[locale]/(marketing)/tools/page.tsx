import { SparklesIcon, WrenchIcon } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { ToolsHub } from "@/components/tools/tools-hub";

export const metadata = {
  title: "Kimyogar Asboblari — Molar massa, Balanslagich, Eruvchanlik | Molarya UZ",
  description:
    "Molar massa hisoblagich, kimyoviy tenglama muvozanatlagich, eruvchanlik jadvali va eritmalar konsentratsiyasi kalkulyatori.",
};

export default function ToolsPage() {
  return (
    <>
      <PageHero
        eyebrow="Interaktiv Asboblar to‘plami"
        title="Kimyogarning Raqamli Ish Stoli"
        description="Kimyoviy tenglamalarni bir zumda muvozanatlang, molar massani hisoblang, eruvchanlik jadvalini o‘rganing va DTM testlarida o‘z bilimingizni sinang."
        icon={WrenchIcon}
      />
      <div className="container-page py-10 sm:py-14">
        <ToolsHub />
      </div>
    </>
  );
}
