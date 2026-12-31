"use client";

import { useLocale } from "next-intl";
import { SubjectIcon } from "@/components/shared/subject-icon";
import { Link } from "@/i18n/navigation";
import { asLang } from "@/lib/science/i18n";
import type { Subject } from "@/lib/science/sims/types";
import { cn } from "@/lib/utils";

const SUBJECTS = {
  physics: { uz: "Fizika", ru: "Физика", en: "Physics", solid: "bg-blue-600" },
  chemistry: { uz: "Kimyo", ru: "Химия", en: "Chemistry", solid: "bg-violet-600" },
  biology: { uz: "Biologiya", ru: "Биология", en: "Biology", solid: "bg-rose-600" },
} as const;

/** One-tap switch between the three laboratories. */
export function SubjectSwitcher({ current }: { current: Subject }) {
  const lang = asLang(useLocale());
  return (
    <nav className="flex shrink-0 items-center gap-1 rounded-full border border-current/10 bg-current/5 p-1" aria-label={{ uz: "Fan", ru: "Предмет", en: "Subject" }[lang]}>
      {(Object.keys(SUBJECTS) as Subject[]).map((s) => (
        <Link key={s} href={`/virtual-lab/${s}`} aria-current={s === current ? "page" : undefined} title={SUBJECTS[s][lang]} className={cn("inline-flex items-center gap-1.5 rounded-full p-0.5 text-[12.5px] font-bold transition-colors xl:pr-3", s === current ? cn(SUBJECTS[s].solid, "text-white") : "opacity-80 hover:bg-current/10 hover:opacity-100")}>
          <SubjectIcon subject={s} className="size-7" />
          <span className="max-xl:sr-only">{SUBJECTS[s][lang]}</span>
        </Link>
      ))}
    </nav>
  );
}
