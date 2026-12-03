import { getTranslations } from "next-intl/server";
import { getPublicPlatformMetrics } from "@/server/analytics";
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
  const metrics = getPublicPlatformMetrics();

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: t("siteName"),
    description: t("description"),
    sameAs: [
      "https://t.me/kimyolab_uz",
      "https://instagram.com/kimyolab_uz",
      "https://youtube.com/@kimyolab_uz",
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <KimyoLabHero initialMetrics={metrics} />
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
