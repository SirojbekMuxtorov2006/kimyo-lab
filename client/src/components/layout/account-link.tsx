"use client";

import type * as React from "react";
import { useTranslations } from "next-intl";
import { UserRoundIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useSession } from "@/lib/api/client";
import { cn } from "@/lib/utils";

/** Header entry point: "Kirish" when signed out, the user's first name when signed in. */
export function AccountLink({
  className,
  ...rest
}: { className?: string } & Omit<React.ComponentPropsWithoutRef<"a">, "href">) {
  const t = useTranslations("Header");
  const { data: user, isLoading } = useSession();
  if (isLoading) return <span className={cn("inline-block w-14", className)} aria-hidden="true" />;
  return (
    <Link
      {...rest}
      href={user ? "/account" : "/login"}
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-[13.5px] font-semibold text-slate-700 transition-colors hover:text-brand",
        className
      )}
    >
      <UserRoundIcon className="size-4" aria-hidden="true" />
      <span className="max-w-[9rem] truncate">{user ? user.fullName.split(" ")[0] || t("account") : t("login")}</span>
    </Link>
  );
}
