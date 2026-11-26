import type { LucideIcon } from "lucide-react";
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

/**
 * Unified Kimyo-Lab futuristic Navy hero banner used across all inner pages
 * (Courses, AI Tutor, Tools, Quizzes, Periodic Table, Molecules, Pricing, Contact, etc.).
 */
export function PageHero({
  eyebrow,
  title,
  description,
  icon: Icon,
  className,
  children,
}: PageHeroProps) {
  return (
    <section
      className={cn(
        "relative isolate overflow-hidden border-b border-white/10 bg-gradient-to-b from-[#071638] via-[#091A40] to-[#0B1F4D] px-6 py-14 text-white sm:py-18",
        className
      )}
    >
      {/* Ambient futuristic glow */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -top-24 left-1/2 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(113,60,244,0.32),transparent_72%)] blur-3xl" />
        <div className="absolute -bottom-24 right-1/4 h-64 w-96 rounded-full bg-[radial-gradient(closest-side,rgba(32,215,245,0.22),transparent_72%)] blur-3xl" />
      </div>

      <div className="container-page relative z-10 flex flex-col items-center gap-4 text-center">
        {Icon ? (
          <span className="inline-flex size-13 items-center justify-center rounded-2xl bg-gradient-to-br from-[#20D7F5]/20 via-[#2563EB]/25 to-[#713CF4]/30 text-[#20D7F5] ring-1 ring-white/15 shadow-[0_0_28px_-6px_rgba(32,215,245,0.6)]">
            <Icon className="size-6" aria-hidden="true" />
          </span>
        ) : null}

        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#20D7F5] backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-[#20D7F5]" aria-hidden="true" />
          {eyebrow}
        </span>

        <h1 className="max-w-3xl text-balance text-3xl font-black leading-[1.1] tracking-tight text-white sm:text-4xl lg:text-[44px]">
          {title}
        </h1>

        {description ? (
          <p className="max-w-2xl text-balance text-[15px] leading-relaxed text-slate-300 sm:text-base">
            {description}
          </p>
        ) : null}

        {children ? <div className="mt-2">{children}</div> : null}
      </div>
    </section>
  );
}
