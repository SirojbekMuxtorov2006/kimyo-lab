import { getTranslations } from "next-intl/server";
import { getPublicPlatformMetrics } from "@/server/analytics";
import { KimyoLabHero } from "@/components/marketing/kimyolab-hero";
import { ToolsBento } from "@/components/marketing/tools-bento";
import { StepProcessSection } from "@/components/marketing/step-process-section";
import { PricingSection } from "@/components/marketing/pricing-section";
import { FaqSection } from "@/components/marketing/faq-section";
import { CtaSection } from "@/components/marketing/cta-section";
import { LabWalkthrough } from "@/components/marketing/lab-walkthrough";
import { FeaturedExperiments } from "@/components/marketing/featured-experiments";
import { AudienceSection } from "@/components/marketing/audience-section";

export default async function HomePage() {
  const t = await getTranslations("Metadata");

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
      <div className="landing bg-background text-foreground">
      <KimyoLabHero isPilot={getPublicPlatformMetrics().isPilot} />
      <LabWalkthrough />
      <FeaturedExperiments />
      <ToolsBento />
      <StepProcessSection />
      <AudienceSection />
      <PricingSection />
      <FaqSection />
      <CtaSection />
      </div>
    </>
  );
}
