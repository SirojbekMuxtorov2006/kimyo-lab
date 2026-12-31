import { useTranslations } from "next-intl";
import { Atom, Beaker, Flame, FlaskConical, Hexagon, Scale, TestTube, Zap } from "lucide-react";
import { IconBadge } from "@/components/shared/icon-badge";

const topics = [
  { key: "atom", tone: "blue", icon: Atom },
  { key: "reactions", tone: "orange", icon: Flame },
  { key: "solutions", tone: "teal", icon: Beaker },
  { key: "organic", tone: "violet", icon: Hexagon },
  { key: "electrolysis", tone: "orange", icon: Zap },
  { key: "stoichiometry", tone: "pink", icon: Scale },
  { key: "analytical", tone: "blue", icon: TestTube },
  { key: "inorganic", tone: "lime", icon: FlaskConical },
] as const;

export function TopicMarquee() {
  const t = useTranslations("Topics");
  return (
    <div className="border-y border-border bg-card py-3">
      <ul className="container-page flex flex-wrap justify-center gap-x-6 gap-y-2">
        {topics.map((topic) => (
          <li key={topic.key} className="flex items-center gap-2 text-sm font-semibold">
            <IconBadge icon={topic.icon} tone={topic.tone} className="icon-badge-sm" />
            {t(topic.key)}
          </li>
        ))}
      </ul>
    </div>
  );
}
