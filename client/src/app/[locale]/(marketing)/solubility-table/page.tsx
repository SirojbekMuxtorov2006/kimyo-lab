import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { GridIcon } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { SolubilityTableTool } from "@/components/tools/solubility-table-tool";
import { asLang } from "@/lib/science/i18n";

const TEXT = {
  uz: { eyebrow: "Ma’lumotnoma", title: "Eruvchanlik jadvali", description: "Tuz, asos va kislotalarning suvda eruvchanligi. Katakni bosib tafsilotni ko‘ring." },
  ru: { eyebrow: "Справочник", title: "Таблица растворимости", description: "Растворимость солей, оснований и кислот в воде. Нажмите на ячейку для подробностей." },
  en: { eyebrow: "Reference", title: "Solubility table", description: "Water solubility of salts, bases and acids. Select a cell for details." },
};

export async function generateMetadata(): Promise<Metadata> {
  const x = TEXT[asLang(await getLocale())];
  return { title: `${x.title} | Fanxona`, description: x.description };
}

export default async function SolubilityTablePage() {
  const x = TEXT[asLang(await getLocale())];
  return (
    <>
      <PageHero eyebrow={x.eyebrow} title={x.title} description={x.description} icon={GridIcon} />
      <div className="container-page py-12">
        <SolubilityTableTool />
      </div>
    </>
  );
}
