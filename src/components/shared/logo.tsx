import Image from "next/image";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
  inverted?: boolean;
  /** Localized accessible name; required when the wordmark is hidden. */
  description?: string;
}

export function Logo({ className, iconOnly = false, inverted = false, description }: LogoProps) {
  if (iconOnly || inverted) {
    return (
      <span className={cn("inline-flex items-center gap-2", className)}>
        <Image
          src="/images/brand/kimyolab-icon.png"
          alt={iconOnly ? description ?? "kimyolab" : ""}
          width={36}
          height={36}
          className="size-9 shrink-0"
          priority
        />
        {!iconOnly && (
          <span className="text-[19px] font-extrabold tracking-tight text-white">
            kimyo<span className="text-sky-400">lab</span>
          </span>
        )}
      </span>
    );
  }

  return (
    <span className={cn("inline-flex shrink-0 items-center", className)}>
      <Image
        src="/images/brand/kimyolab-logo.png"
        alt={description ?? "kimyolab"}
        width={160}
        height={32}
        className="h-8 w-auto max-w-none shrink-0"
        priority
      />
    </span>
  );
}
