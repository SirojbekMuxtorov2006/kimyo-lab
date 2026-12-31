import { getLocale } from "next-intl/server";
import { FlaskRoundIcon, VideoIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { SubjectCards } from "@/components/science/subject-cards";
import { SubjectIcon } from "@/components/shared/subject-icon";
import { asLang } from "@/lib/science/i18n";

export const LABS_TEXT = {
  uz: { eyebrow: "210 ta tajriba", title: "Virtual laboratoriyalar", lead: "Fizika, kimyo va biologiyadan 210 ta tajriba.",
    free: "Erkin kimyo laboratoriyasi", freeLead: "Reaktivlarni o‘zingiz aralashtiring, 118 element bilan ishlang.", video: "Video darslar", videoLead: "O‘qituvchilar yuklagan darslarni ko‘ring." },
  ru: { eyebrow: "210 опытов", title: "Виртуальные лаборатории", lead: "210 опытов по физике, химии и биологии.",
    free: "Свободная химическая лаборатория", freeLead: "Смешивайте реактивы сами, работайте со 118 элементами.", video: "Видеоуроки", videoLead: "Смотрите уроки, загруженные учителями." },
  en: { eyebrow: "210 experiments", title: "Virtual labs", lead: "210 experiments in physics, chemistry and biology.",
    free: "Free chemistry lab", freeLead: "Mix reagents yourself and work with all 118 elements.", video: "Video lessons", videoLead: "Watch lessons uploaded by teachers." },
};

export async function LabsView() {
  const lang = asLang(await getLocale());
  const t = LABS_TEXT[lang];
  return (
    <>
    <div className="bg-aurora-soft">
    <header className="container-page flex flex-col items-start justify-between gap-6 pt-8 sm:pt-10 lg:flex-row lg:items-center">
      <div className="max-w-2xl">
        <p className="eyebrow w-fit">{t.eyebrow}</p>
        <h1 className="mt-3 font-heading text-3xl font-black text-foreground sm:text-5xl">{t.title}</h1>
        <p className="mt-3 text-muted-foreground sm:text-lg">{t.lead}</p>
      </div>
      <div className="flex gap-3 sm:gap-5" aria-hidden="true">
        {(["physics", "chemistry", "biology"] as const).map((id, i) => (
          <SubjectIcon key={id} subject={id} className={`art-float size-20 drop-shadow-xl sm:size-28 ${i === 1 ? "lg:-translate-y-3" : ""}`} />
        ))}
      </div>
    </header>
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
    </section>
    </div>
    </>
  );
}
