import type { Metadata } from "next";
import { ListChecksIcon } from "lucide-react";
import { getLocale } from "next-intl/server";
import { PageHero } from "@/components/shared/page-hero";
import { StudyTasks } from "@/components/tools/study-tasks";
import { asLang } from "@/lib/science/i18n";

const TEXT = {
  uz: { eyebrow: "Mashq", title: "O‘quv masalalari", description: "Trenajyorda mashq qiling va laboratoriyada amaliy topshiriqlarni bajaring." },
  ru: { eyebrow: "Практика", title: "Учебные задачи", description: "Тренируйтесь и выполняйте практические задания в лаборатории." },
  en: { eyebrow: "Practice", title: "Study tasks", description: "Practise in the trainer and complete practical tasks in the lab." },
};

export async function generateMetadata(): Promise<Metadata> {
  const x = TEXT[asLang(await getLocale())];
  return { title: `${x.title} | Fanxona`, description: x.description };
}

export default async function TasksPage() {
  const x = TEXT[asLang(await getLocale())];
  return (
    <>
      <PageHero eyebrow={x.eyebrow} title={x.title} description={x.description} icon={ListChecksIcon} />
      <div className="container-page py-10">
        <StudyTasks />
      </div>
    </>
  );
}
