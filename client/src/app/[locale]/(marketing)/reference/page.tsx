import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { ArrowRightIcon, BookOpenIcon, CloudIcon, DropletIcon, FlaskConicalIcon, GridIcon, LayersIcon, TableIcon } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { IconBadge } from "@/components/shared/icon-badge";
import { Link } from "@/i18n/navigation";
import { REACTION_GROUPS, reactionsOf, type GroupSlug } from "@/lib/lab/catalog";
import { asLang } from "@/lib/science/i18n";

const TEXT = {
  uz: { eyebrow: "Ma’lumotnoma", title: "Maktab kimyosi ma’lumotnomasi", description: "Jadvallar va tushuntirilgan reaksiyalar — akkauntsiz o‘qiladi.", periodic: "Davriy jadval", periodicText: "118 element: belgi, nom, atom massasi va xossalari.", solubility: "Eruvchanlik jadvali", solubilityText: "Kation va anionlar: eriydigan, kam eriydigan va cho‘kma tushadigan moddalar.", count: "ta reaksiya", open: "Ochish" },
  ru: { eyebrow: "Справочник", title: "Справочник по школьной химии", description: "Таблицы и разобранные реакции — читаются без аккаунта.", periodic: "Таблица Менделеева", periodicText: "118 элементов: символы, названия, атомные массы и свойства.", solubility: "Таблица растворимости", solubilityText: "Катионы и анионы: растворимые, малорастворимые и осадки.", count: "реакций", open: "Открыть" },
  en: { eyebrow: "Reference", title: "School chemistry reference", description: "Tables and explained reactions — readable without an account.", periodic: "Periodic table", periodicText: "118 elements: symbols, names, atomic masses and properties.", solubility: "Solubility table", solubilityText: "Cations and anions: soluble, slightly soluble and insoluble compounds.", count: "reactions", open: "Open" },
};

const ICONS: Record<GroupSlug, typeof CloudIcon> = { precipitate: LayersIcon, gas: CloudIcon, "acid-base": DropletIcon, other: FlaskConicalIcon };

export async function generateMetadata(): Promise<Metadata> {
  const x = TEXT[asLang(await getLocale())];
  return { title: `${x.title} | Fanxona`, description: x.description };
}

export default async function ReferencePage() {
  const lang = asLang(await getLocale());
  const x = TEXT[lang];
  const cards = [
    { href: "/periodic-table", title: x.periodic, text: x.periodicText, icon: TableIcon, meta: "118" },
    { href: "/solubility-table", title: x.solubility, text: x.solubilityText, icon: GridIcon, meta: "" },
    ...REACTION_GROUPS.map((g) => ({ href: `/reference/${g.slug}`, title: g.title[lang], text: g.description[lang], icon: ICONS[g.slug], meta: `${reactionsOf(g.slug).length} ${x.count}` })),
  ];

  return (
    <>
      <PageHero eyebrow={x.eyebrow} title={x.title} description={x.description} icon={BookOpenIcon} />
      <div className="container-page grid gap-5 py-12 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Link key={card.href} href={card.href} className="lift group flex flex-col gap-4 rounded-3xl border border-border bg-card p-6 shadow-sm">
            <IconBadge icon={card.icon} />
            <span className="block text-lg font-extrabold text-foreground">{card.title}</span>
            <span className="block text-sm leading-relaxed text-muted-foreground">{card.text}</span>
            <span className="mt-auto flex items-center justify-between gap-3 pt-2 text-sm font-bold text-primary">
              <span className="inline-flex items-center gap-1.5">
                {x.open}
                <ArrowRightIcon className="nudge size-4" aria-hidden="true" />
              </span>
              <span className="font-mono text-muted-foreground">{card.meta}</span>
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
