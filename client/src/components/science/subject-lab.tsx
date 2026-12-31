"use client";

import dynamic from "next/dynamic";
import { useLocale } from "next-intl";
import { asLang } from "@/lib/science/i18n";
import type { Subject } from "@/lib/science/sims/types";

function Loading() {
  const lang = asLang(useLocale());
  return (
    <div className="grid min-h-dvh place-items-center bg-[#0d1220] font-bold text-blue-200" role="status">
      {{ uz: "Laboratoriya ochilmoqda…", ru: "Лаборатория открывается…", en: "Opening the lab…" }[lang]}
    </div>
  );
}

// each subject only downloads its own experiments, in the browser
const LABS = {
  physics: dynamic(() => import("./labs/physics"), { ssr: false, loading: Loading }),
  chemistry: dynamic(() => import("./labs/chemistry"), { ssr: false, loading: Loading }),
  biology: dynamic(() => import("./labs/biology"), { ssr: false, loading: Loading }),
};

export function SubjectLab({ subject, initial }: { subject: Subject; initial?: string }) {
  const Lab = LABS[subject];
  return <Lab initial={initial} />;
}
