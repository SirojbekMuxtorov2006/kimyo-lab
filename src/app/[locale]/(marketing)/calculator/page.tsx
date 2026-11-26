import { CalculatorIcon } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { ToolsHub } from "@/components/tools/tools-hub";

export default function CalculatorPage() {
  return (
    <>
      <PageHero
        eyebrow="Chemistry Calculator Pro"
        title="Professional Kimyoviy Kalkulyatorlar To‘plami"
        description="Molyar massa, tenglama balanslagich, stexiometriya, cheklovchi reagent, gaz qonunlari, eritmalar va pH hisoblagichlari."
        icon={CalculatorIcon}
      />
      <div className="container-page py-12">
        <ToolsHub />
      </div>
    </>
  );
}
