import type { Metadata } from "next";
import { Suspense } from "react";
import { getLocale } from "next-intl/server";
import { MicroscopeBench } from "@/components/science/microscope-bench";
import { SubjectLab } from "@/components/science/subject-lab";

export async function generateMetadata(): Promise<Metadata> {
  const title = { uz: "Virtual biologiya laboratoriyasi", ru: "Виртуальная лаборатория биологии", en: "Virtual biology laboratory" };
  const locale = await getLocale();
  return { title: title[locale as keyof typeof title] };
}

async function Lab({ searchParams }: { searchParams: Promise<{ exp?: string }> }) {
  const { exp } = await searchParams;
  return exp ? <SubjectLab key={exp} subject="biology" initial={exp} /> : <MicroscopeBench />;
}

export default function Page({ searchParams }: { searchParams: Promise<{ exp?: string }> }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#0d1220]" />}>
      <Lab searchParams={searchParams} />
    </Suspense>
  );
}
