import type { LucideIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface AuthCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

/** Shared premium shell for all auth screens (login, register, password flows). */
export function AuthCard({
  icon: Icon,
  title,
  description,
  children,
  footer,
  className,
}: AuthCardProps) {
  return (
    <Card
      className={cn(
        "relative w-full max-w-md overflow-hidden rounded-[28px] border border-white/15 bg-card/95 shadow-[0_34px_90px_-26px_rgba(0,0,0,0.75)] backdrop-blur-xl",
        className
      )}
    >
      <span className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-lime-400 via-sky-500 to-violet-500" aria-hidden="true" />
      <span className="pointer-events-none absolute -right-16 -top-20 size-48 rounded-full bg-lime-400/15 blur-3xl" aria-hidden="true" />
      <span className="pointer-events-none absolute -bottom-20 -left-16 size-48 rounded-full bg-violet-500/15 blur-3xl" aria-hidden="true" />
      <CardHeader className="relative space-y-2 pb-4 pt-7">
        <span className="icon-badge icon-badge-lime !size-13 shadow-[0_12px_26px_-10px_rgba(101,163,13,0.65)]">
          <span>
            <Icon strokeWidth={2.2} aria-hidden="true" />
          </span>
        </span>
        <CardTitle className="text-2xl font-extrabold tracking-tight">{title}</CardTitle>
        <CardDescription className="text-sm">{description}</CardDescription>
      </CardHeader>
      <CardContent className="relative space-y-5">
        {children}
        {footer}
      </CardContent>
    </Card>
  );
}
