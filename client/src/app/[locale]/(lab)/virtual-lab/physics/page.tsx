import type { Metadata } from "next";
import { Suspense } from "react";
import { getLocale } from "next-intl/server";
import { CircuitBench } from "@/components/science/circuit-bench";
import { SubjectLab } from "@/components/science/subject-lab";

export async function generateMetadata(): Promise<Metadata> {
  const title = { uz: "Virtual fizika laboratoriyasi", ru: "Виртуальная лаборатория физики", en: "Virtual physics laboratory" };
  const locale = await getLocale();
  return { title: title[locale as keyof typeof title] };
}

async function Lab({ searchParams }: { searchParams: Promise<{ exp?: string }> }) {
  const { exp } = await searchParams;
  return exp ? <SubjectLab key={exp} subject="physics" initial={exp} /> : <CircuitBench />;
}

export default function Page({ searchParams }: { searchParams: Promise<{ exp?: string }> }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#0d1220]" />}>
      <Lab searchParams={searchParams} />
    </Suspense>
  );
}
