"use client";

import { useTranslations } from "next-intl";
import { InfoIcon } from "lucide-react";

/**
 * Shown only in local development when no mail provider is configured:
 * the server returns the emailed link so the flow can be completed.
 */
export function DevLinkNotice({ link }: { link?: string | null }) {
  const t = useTranslations("Auth");
  if (!link) return null;
  return (
    <div className="flex items-start gap-2 rounded-xl border border-primary/25 bg-primary/5 px-3.5 py-2.5 text-[12.5px] leading-snug text-muted-foreground">
      <InfoIcon className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
      <span>
        {t("devLink")}{" "}
        <a href={link} className="break-all font-semibold text-primary underline underline-offset-4">
          {link}
        </a>
      </span>
    </div>
  );
}
