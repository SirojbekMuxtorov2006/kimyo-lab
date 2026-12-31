import { getLocale } from "next-intl/server";
import { FlaskRoundIcon, VideoIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { SubjectCards } from "@/components/science/subject-cards";
import { PageHero } from "@/components/shared/page-hero";
import { LabsHub, type HubCard } from "@/components/science/labs-hub";
import { asLang } from "@/lib/science/i18n";
import { LAB_CARDS, labHref, labScenario, TOPICS } from "@/lib/science/sims";

export const LABS_TEXT = {
  uz: { eyebrow: "210 ta tajriba", title: "Virtual laboratoriyalar", lead: "Fizika, kimyo va biologiyadan 210 ta tajriba. Har birini AI ustoz qadamma-qadam tushuntiradi.",
    free: "Erkin kimyo laboratoriyasi", freeLead: "Reaktivlarni o‘zingiz aralashtiring, 118 element bilan ishlang.", video: "Video darslar", videoLead: "O‘qituvchilar yuklagan darslarni ko‘ring." },
  ru: { eyebrow: "210 опытов", title: "Виртуальные лаборатории", lead: "210 опытов по физике, химии и биологии. Каждый шаг за шагом объясняет ИИ-учитель.",
    free: "Свободная химическая лаборатория", freeLead: "Смешивайте реактивы сами, работайте со 118 элементами.", video: "Видеоуроки", videoLead: "Смотрите уроки, загруженные учителями." },
  en: { eyebrow: "210 experiments", title: "Virtual labs", lead: "210 experiments in physics, chemistry and biology, each explained step by step by an AI teacher.",
    free: "Free chemistry lab", freeLead: "Mix reagents yourself and work with all 118 elements.", video: "Video lessons", videoLead: "Watch lessons uploaded by teachers." },
};

export async function LabsView() {
  const lang = asLang(await getLocale());
  const t = LABS_TEXT[lang];
  const cards: HubCard[] = LAB_CARDS.map((c) => ({
    id: c.id, subject: c.subject, grade: c.grade, title: c.title[lang], note: c.formula ?? c.law[lang], scenario: labScenario(c), href: labHref(c),
    topic: TOPICS[c.subject].find((x) => x.id === c.topic)!.title[lang],
  }));
  return (
    <>
    <PageHero eyebrow={t.eyebrow} title={t.title} description={t.lead} icon={FlaskRoundIcon} />
    <section className="container-page py-8 sm:py-10">
      <SubjectCards />
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {[{ href: "/virtual-lab", icon: FlaskRoundIcon, name: t.free, text: t.freeLead }, { href: "/courses", icon: VideoIcon, name: t.video, text: t.videoLead }].map(({ href, icon: Icon, name, text }) => (
          <Link key={href} href={href} className={`lift flex items-center gap-4 rounded-3xl border border-transparent bg-gradient-to-br p-5 text-white shadow-lg ${href === "/virtual-lab" ? "from-sky-600 to-sky-700" : "from-slate-800 to-slate-900"}`}>
            <span className="pop flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/20"><Icon className="size-6" aria-hidden="true" /></span>
            <span><span className="block text-lg font-extrabold">{name}</span><span className="block text-sm text-blue-50">{text}</span></span>
          </Link>
        ))}
      </div>
      <LabsHub cards={cards} lang={lang} />
    </section>
    </>
  );
}
