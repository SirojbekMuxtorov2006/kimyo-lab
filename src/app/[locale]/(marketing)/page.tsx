import { getTranslations } from "next-intl/server";
import { KimyoLabHero } from "@/components/marketing/kimyolab-hero";
import { StudentDashboardPreview } from "@/components/marketing/student-dashboard-preview";
import { PlatformBento } from "@/components/marketing/platform-bento";
import { SafeLabSection } from "@/components/marketing/safe-lab-section";
import { StepProcessSection } from "@/components/marketing/step-process-section";
import { StarterExperimentsSection } from "@/components/marketing/starter-experiments-section";
import { ChemicalEngineSection } from "@/components/marketing/chemical-engine-section";
import { UzbekistanSection } from "@/components/marketing/uzbekistan-section";
import { Reveal } from "@/components/shared/reveal";
import { AudienceSection } from "@/components/marketing/audience-section";
import { SchoolPilotSection } from "@/components/marketing/school-pilot-section";
import { PricingSection } from "@/components/marketing/pricing-section";
import { CtaSection } from "@/components/marketing/cta-section";

export default async function HomePage() {
  const t = await getTranslations("Metadata");

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: t("siteName"),
    description: t("description"),
    sameAs: [
      "https://t.me/molarya_uz",
      "https://instagram.com/molarya_uz",
      "https://youtube.com/@molarya_uz",
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <KimyoLabHero />
      <StudentDashboardPreview />
      <PlatformBento />
      <Reveal><SafeLabSection /></Reveal>
      <UzbekistanSection />
      <Reveal><StepProcessSection /></Reveal>
      <Reveal><StarterExperimentsSection /></Reveal>
      <Reveal><ChemicalEngineSection /></Reveal>
      <Reveal><AudienceSection /></Reveal>
      <Reveal><SchoolPilotSection /></Reveal>
      <Reveal><PricingSection /></Reveal>
      <CtaSection />
    </>
  );
}
