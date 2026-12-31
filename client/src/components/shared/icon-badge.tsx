import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type IconTone = keyof typeof tones;

const tones = {
  lime: "icon-badge-lime",
  dark: "icon-badge-dark",
  cream: "icon-badge-cream",
  blue: "icon-badge-blue",
  violet: "icon-badge-violet",
  orange: "icon-badge-orange",
  pink: "icon-badge-pink",
  teal: "icon-badge-teal",
};

/** Flat coloured tile with an icon. */
export function IconBadge({
  icon: Icon,
  tone = "lime",
  className,
}: {
  icon: LucideIcon;
  tone?: IconTone;
  className?: string;
}) {
  return (
    <span className={cn("icon-badge", tones[tone], className)} aria-hidden="true">
      <span>
        <Icon strokeWidth={2.2} />
      </span>
    </span>
  );
}
