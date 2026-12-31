import { ArrowRightIcon, AtomIcon, BookOpenIcon, Clock3Icon, DnaIcon, FlaskConicalIcon, SparklesIcon, StarIcon } from "lucide-react";
import { getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { asLang } from "@/lib/science/i18n";
import { LAB_CARDS, labHref } from "@/lib/science/sims";
import { SubjectArt } from "@/components/marketing/subject-art";

const TEXT = {
  uz: { physics: "Fizika", chemistry: "Kimyo", biology: "Biologiya", count: "ta tajriba", open: "Barchasini ochish", grade: "sinf", featured: "Boshlash uchun", more: "yana", topics: "Mavzular" },
  ru: { physics: "Физика", chemistry: "Химия", biology: "Биология", count: "опытов", open: "Открыть все", grade: "класс", featured: "С чего начать", more: "ещё", topics: "Темы" },
  en: { physics: "Physics", chemistry: "Chemistry", biology: "Biology", count: "experiments", open: "Open all", grade: "grade", featured: "Start with", more: "more", topics: "Topics" },
};

const SUBJECTS = [
  {
    id: "physics",
    icon: AtomIcon,
    tone: "tone-physics",
    gradient: "from-blue-600 via-blue-500 to-indigo-500",
    glow: "shadow-[0_28px_60px_-30px_rgba(59,130,246,0.7)]",
    button: "from-blue-600 to-indigo-600 hover:shadow-[0_16px_30px_-14px_rgba(59,130,246,0.8)]",
    chip: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
    row: "group-hover:bg-blue-50 dark:group-hover:bg-blue-500/10",
    arrow: "text-blue-600 dark:text-blue-300",
  },
  {
    id: "chemistry",
    icon: FlaskConicalIcon,
    tone: "tone-chemistry",
    gradient: "from-violet-600 via-purple-500 to-fuchsia-500",
    glow: "shadow-[0_28px_60px_-30px_rgba(139,92,246,0.7)]",
    button: "from-violet-600 to-fuchsia-600 hover:shadow-[0_16px_30px_-14px_rgba(139,92,246,0.8)]",
    chip: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
    row: "group-hover:bg-violet-50 dark:group-hover:bg-violet-500/10",
    arrow: "text-violet-600 dark:text-violet-300",
  },
  {
    id: "biology",
    icon: DnaIcon,
    tone: "tone-biology",
    gradient: "from-rose-500 via-pink-500 to-orange-400",
    glow: "shadow-[0_28px_60px_-30px_rgba(244,63,94,0.7)]",
    button: "from-rose-500 to-orange-500 hover:shadow-[0_16px_30px_-14px_rgba(244,63,94,0.8)]",
    chip: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
    row: "group-hover:bg-rose-50 dark:group-hover:bg-rose-500/10",
    arrow: "text-rose-600 dark:text-rose-300",
  },
] as const;

/** One large card per subject: illustration, three starter experiments and the way into all of them. */
export async function SubjectCards() {
  const lang = asLang(await getLocale());
  const t = TEXT[lang];
  return (
    <div className="mt-10 grid gap-6 md:grid-cols-3">
      {SUBJECTS.map(({ id, icon: Icon, tone, gradient, glow, button, chip, row, arrow }) => {
        const cards = LAB_CARDS.filter((card) => card.subject === id);
        return (
          <article
            key={id}
            className={`${tone} ${glow} lift group relative flex flex-col overflow-hidden rounded-[28px] border border-border bg-card shadow-[var(--shadow-card)]`}
          >
            <div className={`relative h-44 overflow-hidden bg-gradient-to-br ${gradient} text-white`}>
              <div className="absolute inset-0 bg-grid-dark opacity-50" aria-hidden="true" />
              <div className="absolute -right-10 -top-14 size-44 rounded-full border border-white/15 bg-white/10" aria-hidden="true" />
              <div className="absolute -bottom-16 -left-10 size-36 rounded-full border border-white/10" aria-hidden="true" />
              <div className="absolute inset-x-0 bottom-0 h-28 opacity-95 transition-transform duration-500 group-hover:scale-105">
                <SubjectArt subject={id} />
              </div>
              <div className="relative flex items-start justify-between p-5">
                <span className="grid size-14 place-items-center rounded-2xl border border-white/25 bg-white/20 text-white shadow-lg backdrop-blur-md transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
                  <Icon className="size-7" aria-hidden="true" />
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-slate-950/25 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                  <SparklesIcon className="size-3" aria-hidden="true" />
                  {cards.length} {t.count}
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-6 pt-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-2xl font-black text-foreground">{t[id]}</h2>
                <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${chip}`}>{cards.length} {t.count}</span>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                <BookOpenIcon className="size-3.5" aria-hidden="true" />
                {t.featured}
              </p>

              <ul className="mt-4 flex-1 space-y-1.5">
                {cards.slice(0, 3).map((card, index) => (
                  <li key={card.id}>
                    <Link
                      href={labHref(card)}
                      prefetch={false}
                      className={`flex items-center gap-3 rounded-2xl px-2.5 py-2.5 transition-colors duration-200 ${row}`}
                    >
                      <span className={`grid size-8 shrink-0 place-items-center rounded-xl font-mono text-[11px] font-black ${chip}`}>
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-foreground">{card.title[lang]}</span>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock3Icon className="size-3" aria-hidden="true" />
                          {card.grade}-{t.grade}
                        </span>
                      </span>
                      <ArrowRightIcon className={`nudge size-4 ${arrow}`} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>

              <Link
                href={`/labs/${id}`}
                className={`mt-5 group/btn inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r ${button} py-3.5 text-sm font-black text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0`}
              >
                {t.open}
                <ArrowRightIcon className="nudge size-4" aria-hidden="true" />
              </Link>

              <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <StarIcon className="size-3.5 text-amber-500" aria-hidden="true" />
                  {cardCountLabel(cards.length, lang, t)}
                </span>
                <Link href="/labs" className="font-bold text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline">
                  {t.topics} →
                </Link>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function cardCountLabel(count: number, lang: string, t: (typeof TEXT)[keyof typeof TEXT]) {
  if (lang === "ru") return `${count - 3} ${t.more} ${t.count}`;
  if (lang === "en") return `${count - 3} ${t.more} ${t.count}`;
  return `yana ${count - 3} ${t.count}`;
}
