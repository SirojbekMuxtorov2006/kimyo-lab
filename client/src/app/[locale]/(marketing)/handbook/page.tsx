import type { Metadata } from "next";
import { BookOpenIcon } from "lucide-react";
import { getLocale } from "next-intl/server";
import { PageHero } from "@/components/shared/page-hero";
import { Handbook } from "@/components/tools/handbook";
import { asLang } from "@/lib/science/i18n";

const TEXT = {
  uz: { eyebrow: "Qo‘llanma", title: "Laboratoriya qo‘llanmasi", description: "Jadvallar, xavfsizlik qoidalari va ish texnikasi bir joyda." },
  ru: { eyebrow: "Справочник", title: "Лабораторный справочник", description: "Таблицы, правила безопасности и техника работы. Статьи пока на узбекском." },
  en: { eyebrow: "Handbook", title: "Lab handbook", description: "Tables, safety rules and technique. Articles are in Uzbek for now." },
};

export async function generateMetadata(): Promise<Metadata> {
  const x = TEXT[asLang(await getLocale())];
  return { title: `${x.title} | Fanxona`, description: x.description };
}

export default async function HandbookPage() {
  const x = TEXT[asLang(await getLocale())];
  return (
    <>
      <PageHero eyebrow={x.eyebrow} title={x.title} description={x.description} icon={BookOpenIcon} />
      <div className="container-page py-10">
        <Handbook />
      </div>
    </>
  );
}
