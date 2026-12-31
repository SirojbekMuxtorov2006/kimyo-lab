import { getLocale } from "next-intl/server";
import { ReactionCard } from "@/components/shared/reaction-card";
import { Link } from "@/i18n/navigation";
import { reactions } from "@/lib/lab/chemistry";
import { asLang } from "@/lib/science/i18n";

const IDS = ["carbonate-marble", "silver-chloride", "neutralization-hcl", "copper-hydroxide"];

const TEXT = {
  uz: { title: "Kuzatsa bo‘ladigan kimyo", description: "Katalogdan to‘rtta tajriba. Oching va natijani o‘zingiz tekshiring.", open: "Tajribani ochish", all: "Barcha reaksiyalar" },
  ru: { title: "Химия, которую можно наблюдать", description: "Четыре опыта из каталога (описания на узбекском). Откройте и проверьте сами.", open: "Открыть опыт", all: "Все реакции" },
  en: { title: "Chemistry you can watch", description: "Four experiments from the catalogue (descriptions in Uzbek). Open one and check it yourself.", open: "Open experiment", all: "All reactions" },
};

export async function FeaturedExperiments() {
  const x = TEXT[asLang(await getLocale())];
  return (
    <section className="py-14 sm:py-20">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-black text-foreground sm:text-4xl">{x.title}</h2>
            <p className="mt-3 text-muted-foreground">{x.description}</p>
          </div>
          <Link href="/reactions" className="text-sm font-bold text-primary hover:underline">{x.all} →</Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {IDS.map((id) => (
            <ReactionCard key={id} reaction={reactions.find((r) => r.id === id)!} openLabel={x.open} />
          ))}
        </div>
      </div>
    </section>
  );
}
