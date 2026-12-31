import { ArrowRightIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Reaction } from "@/lib/lab/chemistry";
import { labHref } from "@/lib/lab/catalog";

export function ReactionCard({ reaction, openLabel }: { reaction: Reaction; openLabel: string }) {
  return (
    <article className="lift flex flex-col rounded-3xl border border-border bg-card p-6 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">{reaction.type}</p>
      <h3 className="mt-3 break-words font-mono text-base font-bold text-foreground">{reaction.equation}</h3>
      <p className="mt-3 text-sm font-medium leading-relaxed text-foreground">{reaction.observation}</p>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{reaction.explanation}</p>
      <Link href={labHref(reaction.id)} className="mt-auto inline-flex items-center gap-1.5 self-start pt-5 text-sm font-bold text-primary hover:underline">
        {openLabel}
        <ArrowRightIcon className="nudge size-4" aria-hidden="true" />
      </Link>
    </article>
  );
}
