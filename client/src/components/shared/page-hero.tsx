import { ChevronRightIcon, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { IconBadge, type IconTone } from "@/components/shared/icon-badge";
import { cn } from "@/lib/utils";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description?: string;
  icon?: LucideIcon;
  inverted?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const TONES: IconTone[] = ["lime", "blue", "violet", "orange", "pink", "teal"];

/** Shared hero banner used across all inner pages. */
export function PageHero({ eyebrow, title, description, icon: Icon, className, children }: PageHeroProps) {
  const t = useTranslations("HeaderV2");
  const tone = TONES[[...eyebrow].reduce((sum, char) => sum + char.charCodeAt(0), 0) % TONES.length];
  return (
    <section
      className={cn(
        "page-band relative isolate overflow-hidden border-b border-border py-10 text-foreground sm:py-14 lg:py-16",
        className
      )}
    >
      <div className="pointer-events-none absolute -right-20 -top-24 -z-10 size-72 rounded-full bg-primary/15 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-28 left-1/3 -z-10 size-72 rounded-full bg-sky-400/10 blur-3xl" aria-hidden="true" />
      <div className="container-page relative z-10">
        <nav aria-label="Breadcrumb" className="mb-7 flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground">
          <Link href="/" className="rounded-md px-1 py-0.5 transition-colors hover:text-primary">{t("home")}</Link>
          <ChevronRightIcon className="size-3.5" aria-hidden="true" />
          <span aria-current="page" className="rounded-md bg-card/70 px-2 py-0.5 font-semibold text-foreground">{eyebrow}</span>
        </nav>
        <div className="flex items-start justify-between gap-8">
          <div className="flex min-w-0 flex-col items-start gap-5 sm:flex-row sm:gap-6">
            {Icon ? <IconBadge icon={Icon} tone={tone} className="!size-16 sm:!size-[4.5rem]" /> : null}
            <div className="min-w-0">
              <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
                <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
                {eyebrow}
              </p>
              <h1 className="mt-3 max-w-3xl text-balance font-heading text-[30px] font-black leading-[1.12] text-foreground sm:text-4xl lg:text-[48px]">
                {title}
              </h1>
              {description ? <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">{description}</p> : null}
            </div>
          </div>
          {Icon ? (
            <div className="relative hidden shrink-0 lg:block" aria-hidden="true">
              <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-primary/25 via-sky-400/15 to-violet-500/20 blur-2xl" />
              <div className="relative grid size-36 rotate-3 place-items-center rounded-[2rem] border border-border/70 bg-card/80 shadow-[var(--shadow-float)] backdrop-blur-xl">
                <Icon className="size-16 -rotate-3 text-primary/80" strokeWidth={1.5} />
                <span className="absolute -right-3 -top-3 size-5 rounded-full bg-sky-400 shadow-lg" />
                <span className="absolute -bottom-2 -left-2 size-3.5 rounded-full bg-violet-500 shadow-lg" />
              </div>
            </div>
          ) : null}
        </div>
        {children ? <div className="mt-7">{children}</div> : null}
      </div>
    </section>
  );
}
