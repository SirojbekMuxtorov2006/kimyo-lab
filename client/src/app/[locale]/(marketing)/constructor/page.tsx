import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { ReactionConstructor } from "@/components/tools/reaction-constructor";
import { asLang } from "@/lib/science/i18n";

const TEXT = {
  uz: { title: "Reaksiya konstruktori", description: "Moddalar va sharoitni tanlang — katalogdagi qaysi reaksiya borishini tekshiring." },
  ru: { title: "Конструктор реакций", description: "Выберите вещества и условия — проверьте, какая реакция из каталога пойдёт." },
  en: { title: "Reaction constructor", description: "Pick substances and conditions to see which catalogue reaction takes place." },
};

export async function generateMetadata(): Promise<Metadata> {
  const x = TEXT[asLang(await getLocale())];
  return { title: `${x.title} | Fanxona`, description: x.description };
}

export default function ConstructorPage() {
  return (
    <div className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6">
      <ReactionConstructor />
    </div>
  );
}
