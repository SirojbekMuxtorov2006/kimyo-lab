import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-wide transition-colors [&_svg]:size-3 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "border-primary/25 bg-primary/10 text-primary",
        secondary: "border-border bg-secondary text-secondary-foreground",
        outline: "border-border bg-card/60 text-muted-foreground",
        accent: "border-blue-500/25 bg-blue-500/10 text-blue-700 dark:text-blue-300",
        demo: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
        success: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        destructive: "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300",
        accentGradient: "border-transparent bg-[linear-gradient(120deg,#84cc16,#4d7c0f)] text-white shadow-[0_6px_16px_-8px_rgba(101,163,13,0.8)]",
        dark: "border-white/15 bg-white/10 text-slate-100 backdrop-blur-md",
        light: "border-border bg-card text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span";
  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
