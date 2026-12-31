"use client";

import { ChevronDownIcon, LayoutDashboardIcon, LogOutIcon, SettingsIcon, UserRoundIcon } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Link, useRouter } from "@/i18n/navigation";
import { api, useSetSession } from "@/lib/api/client";

/** Profile menu shown in the header to a signed-in person. */
export function AccountMenu({ name }: { name: string }) {
  const t = useTranslations("DashboardMenu");
  const account = useTranslations("Account");
  const router = useRouter();
  const setSession = useSetSession();
  const queries = useQueryClient();
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
  const links = [
    { href: "/dashboard", label: t("dashboard"), icon: LayoutDashboardIcon },
    { href: "/account/profile", label: t("profile"), icon: UserRoundIcon },
    { href: "/account/settings", label: t("settings"), icon: SettingsIcon },
  ];

  async function logout() {
    try {
      await api("/auth/logout", { method: "POST" });
    } finally {
      setSession(null);
      queries.removeQueries({ queryKey: ["me"] });
      queries.removeQueries({ queryKey: ["lab-results"] });
      toast.success(account("loggedOut"));
      router.replace("/");
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-border bg-card pl-1.5 pr-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/60">
        <span className="flex size-8 items-center justify-center rounded-md bg-[linear-gradient(135deg,#5c9120,#6a9f2b)] text-xs font-bold text-white" aria-hidden="true">{initials}</span>
        <span className="max-w-[9rem] truncate max-lg:sr-only">{name}</span>
        <ChevronDownIcon className="size-4 text-muted-foreground" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {links.map(({ href, label, icon: Icon }) => (
          <DropdownMenuItem key={href} asChild>
            <Link href={href}>
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem onSelect={() => void logout()}>
          <LogOutIcon className="size-4" aria-hidden="true" />
          {account("logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
