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
        "w-full max-w-md rounded-3xl border border-white/15 bg-card/95 shadow-[0_28px_80px_-20px_rgba(0,0,0,0.65)] backdrop-blur-xl",
        className
      )}
    >
      <CardHeader className="space-y-2 pb-4">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#713CF4] text-white shadow-[0_8px_24px_-6px_rgba(113,60,244,0.75)]">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <CardTitle className="text-2xl font-extrabold tracking-tight">{title}</CardTitle>
        <CardDescription className="text-sm">{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {children}
        {footer}
      </CardContent>
    </Card>
  );
}
