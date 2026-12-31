import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
  headingLevel?: "h2" | "h3";
  inverted?: boolean;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
  headingLevel: Heading = "h2",
  inverted = false,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        align === "center" && "items-center text-center",
        className
      )}
    >
      {eyebrow ? (
        <span
          className={cn(
            "eyebrow w-fit rounded-full border px-3 py-1 text-[11px]",
            inverted
              ? "border-white/15 bg-white/10 text-lime-300"
              : "border-primary/20 bg-primary/10 text-primary"
          )}
        >
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              inverted ? "bg-lime-300" : "bg-primary"
            )}
            aria-hidden="true"
          />
          {eyebrow}
        </span>
      ) : null}
      <Heading
        className={cn(
          "text-balance text-[28px] font-black leading-[1.12] sm:text-[34px] lg:text-[42px]",
          inverted ? "text-white" : "text-foreground"
        )}
      >
        {title}
      </Heading>
      {description ? (
        <p
          className={cn(
            "max-w-2xl text-[15px] leading-relaxed sm:text-base",
            inverted ? "text-slate-300/90" : "text-muted-foreground"
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
