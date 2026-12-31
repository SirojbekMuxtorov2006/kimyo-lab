import type { Metadata } from "next";
import { Suspense } from "react";
import { getLocale } from "next-intl/server";
import { VirtualLab } from "@/components/lab/virtual-lab";
import { SubjectLab } from "@/components/science/subject-lab";
import { LAB_CARDS } from "@/lib/science/sims";

export async function generateMetadata(): Promise<Metadata> {
  const title = { uz: "Virtual kimyo laboratoriyasi", ru: "Виртуальная лаборатория химии", en: "Virtual chemistry laboratory" };
  const locale = await getLocale();
  return { title: title[locale as keyof typeof title] };
}

async function Lab({ searchParams }: { searchParams: Promise<{ exp?: string }> }) {
  const { exp } = await searchParams;
  // one of the 70 experiments, otherwise the free mixing bench (optionally on a reaction scenario)
  if (LAB_CARDS.some((c) => c.subject === "chemistry" && c.id === exp)) return <SubjectLab key={exp} subject="chemistry" initial={exp} />;
  return <VirtualLab key={exp} initialScenario={exp} />;
}

export default function Page({ searchParams }: { searchParams: Promise<{ exp?: string }> }) {
  return (
    <Suspense fallback={<div className="min-h-[calc(100dvh-4rem)] bg-card" />}>
      <Lab searchParams={searchParams} />
    </Suspense>
  );
}
