import { ArrowRightIcon } from "lucide-react";
import { getLocale } from "next-intl/server";
import { LogoMark } from "@/components/shared/logo";
import { SubjectIcon } from "@/components/shared/subject-icon";
import { Link } from "@/i18n/navigation";
import { asLang } from "@/lib/science/i18n";
import { cn } from "@/lib/utils";

const TEXT = {
  uz: { title: "Virtual laboratoriyalar", lead: "Uchta alohida laboratoriya. Birini tanlang.", open: "Kirish", physics: ["Fizika laboratoriyasi", "Elektr zanjiri stoli va 70 ta tajriba"], chemistry: ["Kimyo laboratoriyasi", "Reaktivlar stoli va 70 ta tajriba"], biology: ["Biologiya laboratoriyasi", "Mikroskop stoli va 70 ta tajriba"] },
  ru: { title: "Виртуальные лаборатории", lead: "Три отдельные лаборатории. Выберите одну.", open: "Войти", physics: ["Лаборатория физики", "Стол электрических цепей и 70 опытов"], chemistry: ["Лаборатория химии", "Стол реактивов и 70 опытов"], biology: ["Лаборатория биологии", "Микроскоп и 70 опытов"] },
  en: { title: "Virtual labs", lead: "Three separate laboratories. Pick one.", open: "Enter", physics: ["Physics lab", "Circuit workbench and 70 experiments"], chemistry: ["Chemistry lab", "Reagent bench and 70 experiments"], biology: ["Biology lab", "Microscope bench and 70 experiments"] },
};

const LABS = [
  { id: "physics", color: "from-blue-600 to-indigo-600" },
  { id: "chemistry", color: "from-violet-600 to-fuchsia-600" },
  { id: "biology", color: "from-rose-600 to-orange-500" },
] as const;

export async function LabChooser() {
  const x = TEXT[asLang(await getLocale())];
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-[#0d1220] p-5 text-slate-100">
      <Link href="/" aria-label="3lab"><LogoMark /></Link>
      <div className="text-center">
        <h1 className="font-heading text-3xl font-black sm:text-5xl">{x.title}</h1>
        <p className="mt-3 text-slate-300">{x.lead}</p>
      </div>
      <ul className="grid w-full max-w-5xl gap-4 md:grid-cols-3">
        {LABS.map(({ id, color }) => (
          <li key={id}>
            <Link href={`/virtual-lab/${id}`} className={cn("group flex h-full flex-col items-center gap-4 rounded-[32px] bg-gradient-to-br p-7 text-center text-white shadow-xl transition-transform hover:-translate-y-1.5", color)}>
              <SubjectIcon subject={id} className="size-28 drop-shadow-2xl transition-transform group-hover:scale-105" />
              <span className="text-xl font-black">{x[id][0]}</span>
              <span className="text-sm text-white/85">{x[id][1]}</span>
              <span className="mt-auto inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-black text-slate-900">
                {x.open} <ArrowRightIcon className="size-4" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
