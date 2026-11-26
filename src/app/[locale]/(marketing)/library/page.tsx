import { BookOpenIcon } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { AcademyHubTool } from "@/components/tools/academy-hub-tool";
import { SubstancesEncyclopediaTool } from "@/components/tools/substances-encyclopedia-tool";

export default function LibraryPage() {
  return (
    <>
      <PageHero
        eyebrow="Learning Library"
        title="Kimyo Kutubxonasi, Darsliklar va Moddalar Bazasi"
        description="7–11-sinf darsliklari, formulalar to‘plami, kimyoviy lug‘at va muhim moddalarning batafsil xossalari."
        icon={BookOpenIcon}
      />
      <div className="container-page space-y-10 py-12">
        <AcademyHubTool />
        <SubstancesEncyclopediaTool />
      </div>
    </>
  );
}
