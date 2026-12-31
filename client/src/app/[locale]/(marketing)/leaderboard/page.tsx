import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { TrophyIcon } from "lucide-react";
import { getLeaderboard } from "@/server/analytics";
import { PageHero } from "@/components/shared/page-hero";
import { LeaderboardView } from "@/components/account/leaderboard-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Leaderboard");
  return { title: t("title"), description: t("description") };
}

export default async function LeaderboardPage() {
  const t = await getTranslations("Leaderboard");
  const initialEntries = getLeaderboard({ limit: 50 });

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
        icon={TrophyIcon}
      />
      <LeaderboardView initialEntries={initialEntries} />
    </>
  );
}
