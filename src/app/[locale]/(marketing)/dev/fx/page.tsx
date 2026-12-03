import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FxShowcase } from "@/components/fx/fx-showcase";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("DevFx");
  return {
    title: t("metaTitle"),
    description: t("metaDesc"),
    robots: { index: false, follow: false },
  };
}

export default function DevFxPage() {
  return <FxShowcase />;
}
