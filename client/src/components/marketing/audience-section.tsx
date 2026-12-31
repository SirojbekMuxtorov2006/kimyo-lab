import { ArrowRightIcon, ArrowUpRightIcon, GraduationCapIcon, SchoolIcon, UsersIcon } from "lucide-react";
import { IconBadge, type IconTone } from "@/components/shared/icon-badge";
import { getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { asLang } from "@/lib/science/i18n";

const ICONS = [GraduationCapIcon, UsersIcon, SchoolIcon];
const HREFS = ["/labs", "/for-teachers", "/for-schools"];
const TONES: IconTone[] = ["blue", "violet", "pink"];
const CARD_TONES = ["tone-sky", "tone-violet", "tone-rose"];
const CARD_WASH = [
  "from-sky-500/12 via-transparent to-transparent",
  "from-violet-500/12 via-transparent to-transparent",
  "from-rose-500/12 via-transparent to-transparent",
];
const CARD_LINK = [
  "text-sky-700 dark:text-sky-300",
  "text-violet-700 dark:text-violet-300",
  "text-rose-700 dark:text-rose-300",
];
const CARD_NUM = [
  "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  "bg-violet-500/10 text-violet-700 dark:text-violet-300",
  "bg-rose-500/10 text-rose-700 dark:text-rose-300",
];

const TEXT = {
  uz: {
    eyebrow: "Kimlar uchun",
    title: "Bitta laboratoriya — turli vazifalar",
    open: "Batafsil",
    cards: [
      ["O‘quvchilar uchun", "Tajriba o‘tkazing, kuzatuvni tenglama bilan solishtiring va natijalarga qayting."],
      ["O‘qituvchilar uchun", "Tajribalarni ekranda ko‘rsating va darsni qiziqarli qiling."],
      ["Maktablar uchun", "Sinflar va o‘qituvchilar uchun laboratoriya imkoniyatlari bilan tanishing."],
    ],
  },
  ru: {
    eyebrow: "Для кого",
    title: "Одна лаборатория — разные задачи",
    open: "Подробнее",
    cards: [
      ["Ученикам", "Проводите опыты, сверяйте наблюдения с уравнением и возвращайтесь к результатам."],
      ["Учителям", "Показывайте опыты на экране и оживляйте урок."],
      ["Школам", "Узнайте о возможностях лаборатории для классов и учителей."],
    ],
  },
  en: {
    eyebrow: "Who it’s for",
    title: "One lab, different jobs",
    open: "Learn more",
    cards: [
      ["For students", "Run experiments, match what you see to the equation and revisit results."],
      ["For teachers", "Show experiments on screen and bring the lesson to life."],
      ["For schools", "See what the lab offers classes and teachers."],
    ],
  },
};

export async function AudienceSection() {
  const x = TEXT[asLang(await getLocale())];
  return (
    <section className="relative overflow-hidden bg-background py-14 sm:py-20">
      <div className="pointer-events-none absolute -left-24 top-10 size-72 rounded-full bg-sky-400/10 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 bottom-0 size-72 rounded-full bg-rose-400/10 blur-3xl" aria-hidden="true" />
      <div className="container-page relative">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px]">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            {x.eyebrow}
          </span>
          <h2 className="mt-4 text-balance text-3xl font-black tracking-tight text-foreground sm:text-4xl">{x.title}</h2>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {x.cards.map(([title, text], i) => {
            const tone = CARD_TONES[i];
            return (
              <Link
                key={title}
                href={HREFS[i]}
                className={`${tone} lift group relative flex flex-col items-start gap-4 overflow-hidden rounded-[28px] border border-border bg-card p-6 shadow-[var(--shadow-card)]`}
              >
                <span className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${CARD_WASH[i]}`} aria-hidden="true" />
                <span
                  className="pointer-events-none absolute -right-10 -top-12 size-36 rounded-full opacity-25 blur-2xl transition-transform duration-500 group-hover:scale-125"
                  style={{ background: "var(--tone)" }}
                  aria-hidden="true"
                />
                <span className="relative flex w-full items-center justify-between">
                  <IconBadge icon={ICONS[i]} tone={TONES[i]} className="!size-13" />
                  <span className={`grid size-9 place-items-center rounded-full border border-border/70 bg-card/80 text-sm font-black shadow-sm transition-all duration-300 group-hover:rotate-12 group-hover:bg-[var(--tone)] group-hover:text-white ${CARD_NUM[i]}`} aria-hidden="true">
                    <ArrowUpRightIcon className="size-4" />
                  </span>
                </span>
                <span className="relative text-xl font-extrabold tracking-tight text-foreground">{title}</span>
                <span className="relative text-sm leading-relaxed text-muted-foreground">{text}</span>
                <span className={`relative mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-black ${CARD_LINK[i]}`}>
                  {x.open} <ArrowRightIcon className="nudge size-4" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
