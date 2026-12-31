import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { LABS_TEXT, LabsView } from "@/components/science/labs-view";
import { asLang } from "@/lib/science/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = LABS_TEXT[asLang(await getLocale())];
  return { title: t.title, description: t.lead };
}

export default function LabsPage() {
  return <LabsView />;
}
