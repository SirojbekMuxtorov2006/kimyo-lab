import { getTranslations } from "next-intl/server";
import { BotIcon } from "lucide-react";
import { InteractiveAiTutor } from "@/components/ai-tutor/interactive-ai-tutor";
import { StudentsSection } from "@/components/marketing/students-section";
import { getPageMetadata } from "@/lib/metadata";

export async function generateMetadata() {
  return getPageMetadata("aiTutor", "ai-tutor");
}

export default async function AiTutorPage() {
  const t = await getTranslations("Pages.aiTutor");

  return (
    <>
      <div className="bg-aurora-soft">
        <div className="container-page py-6 sm:py-8">
          <header className="mb-6 flex items-center gap-4">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-violet-600 text-white shadow-lg">
              <BotIcon className="size-7" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-primary">{t("eyebrow")}</p>
              <h1 className="font-heading text-xl font-black text-foreground sm:text-3xl">{t("title")}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{t("description")}</p>
            </div>
          </header>
          <InteractiveAiTutor />
        </div>
      </div>
      <StudentsSection />
    </>
  );
}
