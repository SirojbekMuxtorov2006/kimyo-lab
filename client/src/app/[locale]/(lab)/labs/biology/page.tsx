import type { Metadata } from "next";
import { Suspense } from "react";
import { getLocale } from "next-intl/server";
import { SubjectLab } from "@/components/science/subject-lab";

export async function generateMetadata(): Promise<Metadata> {
  const title = { uz: "Biologiya laboratoriyasi", ru: "Лаборатория биологии", en: "Biology lab" };
  const locale = await getLocale();
  return { title: title[locale as keyof typeof title] };
}

async function Lab({ searchParams }: { searchParams: Promise<{ exp?: string }> }) {
  const { exp } = await searchParams;
  return <SubjectLab key={exp} subject="biology" initial={exp} />;
}

export default function BiologyLabPage({ searchParams }: { searchParams: Promise<{ exp?: string }> }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#0d1220]" />}>
      <Lab searchParams={searchParams} />
    </Suspense>
  );
}
