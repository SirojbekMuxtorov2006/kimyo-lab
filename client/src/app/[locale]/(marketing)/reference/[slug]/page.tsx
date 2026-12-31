import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { BookOpenIcon } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { ReactionCard } from "@/components/shared/reaction-card";
import { Link } from "@/i18n/navigation";
import { REACTION_GROUPS, reactionsOf } from "@/lib/lab/catalog";
import { asLang } from "@/lib/science/i18n";

const TEXT = {
  uz: { eyebrow: "Ma’lumotnoma", open: "Laboratoriyada ochish", back: "Ma’lumotnomaga qaytish", note: "" },
  ru: { eyebrow: "Справочник", open: "Открыть в лаборатории", back: "Назад в справочник", note: "Описания реакций пока доступны на узбекском языке." },
  en: { eyebrow: "Reference", open: "Open in the lab", back: "Back to the reference", note: "Reaction descriptions are currently available in Uzbek." },
};

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return REACTION_GROUPS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const group = REACTION_GROUPS.find((g) => g.slug === slug);
  if (!group) return {};
  const lang = asLang(await getLocale());
  return { title: `${group.title[lang]} | Fanxona`, description: group.description[lang] };
}

export default async function ReferenceGroupPage({ params }: Props) {
  const { slug } = await params;
  const group = REACTION_GROUPS.find((g) => g.slug === slug);
  if (!group) notFound();
  const lang = asLang(await getLocale());
  const x = TEXT[lang];

  return (
    <>
      <PageHero eyebrow={x.eyebrow} title={group.title[lang]} description={group.description[lang]} icon={BookOpenIcon} />
      <div className="container-page py-12">
        <Link href="/reference" className="text-sm font-bold text-primary hover:underline">← {x.back}</Link>
        {x.note ? <p className="mt-3 text-sm text-muted-foreground">{x.note}</p> : null}
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {reactionsOf(group.slug).map((reaction) => (
            <ReactionCard key={reaction.id} reaction={reaction} openLabel={x.open} />
          ))}
        </div>
      </div>
    </>
  );
}
