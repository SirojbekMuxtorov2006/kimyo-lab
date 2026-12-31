import { cn } from "@/lib/utils";

/** Hexagon = chemistry, orbit = physics, leaf = biology. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("size-9 shrink-0 drop-shadow-[0_6px_12px_rgba(101,163,13,0.35)]", className)} aria-hidden="true">
      <defs>
        <linearGradient id="fx-logo-bg" x1="4" y1="2" x2="44" y2="46" gradientUnits="userSpaceOnUse">
          <stop stopColor="#a3e635" />
          <stop offset="0.55" stopColor="#65a30d" />
          <stop offset="1" stopColor="#3f6212" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill="url(#fx-logo-bg)" />
      <path d="M24 7 38.7 15.5v17L24 41 9.3 32.5v-17z" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" opacity="0.95" />
      <ellipse cx="24" cy="24" rx="19" ry="7" transform="rotate(-32 24 24)" fill="none" stroke="#ECFCCB" strokeWidth="1.8" />
      <circle cx="40.1" cy="13.9" r="3.2" fill="#FDE047" />
      <path d="M17.5 30.5C16 21 22 15.5 31.5 16.5 32.5 26 27 32 17.5 30.5Z" fill="#fff" />
      <path d="M17.5 30.5 26.5 21.5" stroke="#65a30d" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
  inverted?: boolean;
  /** Localized accessible name; required when the wordmark is hidden. */
  description?: string;
}

export function Logo({ className, iconOnly = false, inverted = false, description }: LogoProps) {
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-2", className)}>
      <LogoMark />
      {iconOnly ? (
        <span className="sr-only">{description ?? "Fanxona"}</span>
      ) : (
        <span className={cn("text-[19px] font-black tracking-tight", inverted ? "text-white" : "text-foreground")}>
          Fan<span className={inverted ? "text-lime-300" : "text-primary"}>xona</span>
        </span>
      )}
    </span>
  );
}
