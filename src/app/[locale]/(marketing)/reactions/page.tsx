import { FlameIcon } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { ReactionEncyclopediaTool } from "@/components/tools/reaction-encyclopedia-tool";

export default function ReactionsPage() {
  return (
    <>
      <PageHero
        eyebrow="Reaction Encyclopedia"
        title="Kimyoviy Reaksiyalar Ensiklopediyasi"
        description="Birikish, ajralish, o‘rin olish, almashinish, OQR, neytrallanish va organik reaksiyalar mexanizmlari hamda kuzatuvlari."
        icon={FlameIcon}
      />
      <div className="container-page py-12">
        <ReactionEncyclopediaTool />
      </div>
    </>
  );
}
