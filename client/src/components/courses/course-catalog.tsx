import { IconBadge } from "@/components/shared/icon-badge";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRightIcon, AtomIcon, Clock3Icon, FlaskConicalIcon, LayersIcon, TrophyIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { sampleCourses, type Course } from "@/data/courses";
import { Reveal } from "@/components/shared/reveal";
import type { Locale } from "@/i18n/routing";

// one icon per course
const LOOKS = [
  { icon: FlaskConicalIcon, tone: "violet", button: "from-violet-600 to-fuchsia-600 hover:shadow-[0_16px_30px_-14px_rgba(139,92,246,0.75)]" },
  { icon: AtomIcon, tone: "blue", button: "from-blue-600 to-indigo-600 hover:shadow-[0_16px_30px_-14px_rgba(59,130,246,0.75)]" },
  { icon: LayersIcon, tone: "orange", button: "from-amber-500 to-orange-600 hover:shadow-[0_16px_30px_-14px_rgba(245,158,11,0.75)]" },
  { icon: TrophyIcon, tone: "teal", button: "from-teal-600 to-emerald-600 hover:shadow-[0_16px_30px_-14px_rgba(13,148,136,0.75)]" },
] as const;
const LEVEL_STEP: Record<Course["level"], number> = { beginner: 1, intermediate: 2, advanced: 3 };

export async function CourseCatalog() {
  const t = await getTranslations("CourseCatalog");
  const locale = (await getLocale()) as Locale;
  const strings = {
    badge: t("badge"),
    note: t("note"),
    levels: {
      beginner: t("levels.beginner"),
      intermediate: t("levels.intermediate"),
      advanced: t("levels.advanced"),
    },
    lessons: (count: number) => t("lessons", { count }),
    duration: (count: number) => t("duration", { count }),
    levelLabel: t("level"),
    viewCourse: t("viewCourse"),
  };

  return (
    <div className="container-page pt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Badge variant="demo">
          {strings.badge}
        </Badge>
        <p className="max-w-md text-[13px] text-muted-foreground">{strings.note}</p>
      </div>

      <div className="mt-6 grid gap-x-6 gap-y-12 pt-6 md:grid-cols-2">
        {sampleCourses.map((course, index) => (
          <CourseCard key={course.slug} course={course} locale={locale} strings={strings} delay={index * 0.06} look={LOOKS[index % LOOKS.length]} />
        ))}
      </div>
    </div>
  );
}

interface CourseCardStrings {
  badge: string;
  note: string;
  levels: Record<Course["level"], string>;
  lessons: (count: number) => string;
  duration: (count: number) => string;
  levelLabel: string;
  viewCourse: string;
}

export function CourseCard({
  course,
  locale,
  strings,
  delay = 0,
  look = LOOKS[0],
}: {
  course: Course;
  locale: Locale;
  strings: CourseCardStrings;
  delay?: number;
  look?: (typeof LOOKS)[number];
}) {
  const Icon = look.icon;
  return (
    <Reveal delay={delay}>
      <article className="lift group relative flex h-full flex-col rounded-3xl border border-border bg-card shadow-sm">
        <div className="flex items-start justify-between gap-3 px-6">
          <IconBadge icon={Icon} tone={look.tone} className="-mt-6 !size-20" />
          <span className="mt-4 flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-800 dark:bg-sky-500/15 dark:text-sky-200">
            <span className="flex items-end gap-0.5" aria-hidden="true">
              {[1, 2, 3].map((step) => (
                <span key={step} className={`w-1 rounded-sm ${step <= LEVEL_STEP[course.level] ? "bg-sky-600" : "bg-sky-600/25"}`} style={{ height: 4 + step * 3 }} />
              ))}
            </span>
            {strings.levels[course.level]}
          </span>
        </div>
        <h2 className="mt-5 px-6 text-xl font-extrabold leading-snug text-foreground">{course.title[locale]}</h2>

        <div className="flex flex-1 flex-col gap-4 p-6">
          <div className="flex flex-wrap gap-2">
            {course.tags[locale]?.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
          <p className="text-[15px] leading-relaxed text-muted-foreground">{course.summary[locale]}</p>

          <div className="grid grid-cols-2 gap-3 text-sm font-bold text-foreground">
            <span className="flex items-center gap-2 rounded-2xl bg-muted px-3.5 py-3">
              <LayersIcon className="size-4 text-primary" aria-hidden="true" />
              {strings.lessons(course.lessons)}
            </span>
            <span className="flex items-center gap-2 rounded-2xl bg-muted px-3.5 py-3">
              <Clock3Icon className="size-4 text-primary" aria-hidden="true" />
              {strings.duration(course.hours)}
            </span>
          </div>

          {/* the link is stretched over the card, so the whole card opens the course */}
          <Link href={`/courses/${course.slug}`} className={`mt-auto flex items-center justify-center gap-2 rounded-full bg-gradient-to-r ${look.button} py-3.5 text-sm font-black text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 after:absolute after:inset-0`}>
            {strings.viewCourse}
            <ArrowRightIcon className="nudge size-4" aria-hidden="true" />
          </Link>
        </div>
      </article>
    </Reveal>
  );
}
