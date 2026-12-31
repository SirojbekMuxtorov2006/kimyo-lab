import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-bold transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 select-none",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[0_12px_26px_-12px_rgba(101,163,13,0.7)] hover:-translate-y-0.5 hover:bg-lime-600 hover:shadow-[0_18px_34px_-14px_rgba(101,163,13,0.75)] active:translate-y-0 active:scale-[0.98]",
        accentGradient:
          "btn-brand text-white",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground active:scale-[0.98]",
        outline:
          "border border-border bg-card/80 text-foreground shadow-sm backdrop-blur-sm hover:-translate-y-0.5 hover:border-primary/50 hover:bg-accent/70 hover:text-accent-foreground active:translate-y-0 active:scale-[0.98]",
        ghost: "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
        link: "rounded-md text-primary underline-offset-4 hover:underline",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90 active:scale-[0.98]",
      },
      size: {
        default: "h-11 px-6 text-[14.5px]",
        sm: "h-10 px-4 text-[13.5px]",
        lg: "h-12 px-7 text-[15.5px]",
        icon: "size-11",
        iconSm: "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
