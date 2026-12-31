import Image from "next/image";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/images/brand/fanxona-mark.png"
      alt=""
      width={36}
      height={36}
      className={cn("size-9 shrink-0 drop-shadow-[0_6px_12px_rgba(101,163,13,0.35)]", className)}
    />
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
        <span className="sr-only">{description ?? "3lab"}</span>
      ) : (
        <span className={cn("text-[19px] font-black tracking-tight", inverted ? "text-white" : "text-foreground")}>
          3<span className={inverted ? "text-lime-300" : "text-primary"}>lab</span>
        </span>
      )}
    </span>
  );
}
