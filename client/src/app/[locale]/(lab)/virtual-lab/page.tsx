import type { Metadata } from "next";
import { Suspense } from "react";
import { getLocale } from "next-intl/server";
import { VirtualLab } from "@/components/lab/virtual-lab";
import { LabChooser } from "@/components/science/lab-chooser";
import { redirect } from "@/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const title = { uz: "Virtual laboratoriyalar", ru: "Виртуальные лаборатории", en: "Virtual labs" };
  const locale = await getLocale();
  return { title: title[locale as keyof typeof title] };
}

type Params = Promise<{ exp?: string; subject?: string }>;

async function Lab({ searchParams }: { searchParams: Params }) {
  const { exp, subject } = await searchParams;
  if (subject === "physics" || subject === "chemistry" || subject === "biology") {
    redirect({ href: `/virtual-lab/${subject}${exp ? `?exp=${encodeURIComponent(exp)}` : ""}`, locale: await getLocale() });
  }
  // older links to a chemistry scenario
  return exp ? <VirtualLab key={exp} initialScenario={exp} /> : <LabChooser />;
}

export default function VirtualLabPage({ searchParams }: { searchParams: Params }) {
  return (
    <Suspense fallback={<div className="min-h-[calc(100dvh-4rem)] bg-card" />}>
      <Lab searchParams={searchParams} />
    </Suspense>
  );
}
