import { getLocale, getTranslations } from "next-intl/server";
import { asLang } from "@/lib/science/i18n";
import { BookOpenIcon, Clock3Icon, GraduationCapIcon, LayersIcon } from "lucide-react";
import { sampleCourses } from "@/data/courses";
import { PageHero } from "@/components/shared/page-hero";
import { CourseCatalog } from "@/components/courses/course-catalog";
import { VideoLessons } from "@/components/courses/video-lessons";
import { getPageMetadata } from "@/lib/metadata";

const COURSES_WORD = { uz: "ta kurs", ru: "курса", en: "courses" };

export async function generateMetadata() {
  return getPageMetadata("courses", "courses");
}

export default async function CoursesPage() {
  const t = await getTranslations("Pages.courses");
  const c = await getTranslations("CourseCatalog");
  const sum = (key: "lessons" | "hours") => sampleCourses.reduce((n, course) => n + course[key], 0);
  const stats = [
    { icon: GraduationCapIcon, label: `${sampleCourses.length} ${COURSES_WORD[asLang(await getLocale())]}` },
    { icon: LayersIcon, label: c("lessons", { count: sum("lessons") }) },
    { icon: Clock3Icon, label: c("duration", { count: sum("hours") }) },
  ];

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
        icon={BookOpenIcon}
      >
        <ul className="flex flex-wrap gap-3">
          {stats.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-bold text-foreground shadow-sm">
              <Icon className="size-4 text-primary" aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </PageHero>
      <CourseCatalog />
      <VideoLessons />
    </>
  );
}
