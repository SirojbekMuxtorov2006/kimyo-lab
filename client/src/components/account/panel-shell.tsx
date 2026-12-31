"use client";

import * as React from "react";
import {
  ActivityIcon,
  BarChart3Icon,
  BookOpenIcon,
  BotIcon,
  Building2Icon,
  ChevronRightIcon,
  ClipboardCheckIcon,
  CreditCardIcon,
  DatabaseIcon,
  FlaskConicalIcon,
  GraduationCapIcon,
  HomeIcon,
  LayoutDashboardIcon,
  LibraryIcon,
  MenuIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  SettingsIcon,
  ShieldIcon,
  TrophyIcon,
  UserRoundIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { IconTone } from "@/components/shared/icon-badge";
import { Link, usePathname } from "@/i18n/navigation";
import { useSession } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export type PanelRole = "student" | "parent" | "teacher" | "admin";

interface NavItem {
  href: string;
  key:
    | "dashboard" | "lab" | "tutor" | "quizzes" | "leaderboard" | "profile" | "settings" | "classes"
    | "exams" | "courses" | "library" | "overview" | "users" | "schools" | "pricing" | "reactions" | "activity";
  icon: LucideIcon;
  tone: IconTone;
}

const ROLE_CONFIG: Record<PanelRole, { icon: LucideIcon; nav: NavItem[] }> = {
  student: {
    icon: GraduationCapIcon,
    nav: [
      { href: "/dashboard", key: "dashboard", icon: LayoutDashboardIcon, tone: "lime" },
      { href: "/virtual-lab", key: "lab", icon: FlaskConicalIcon, tone: "teal" },
      { href: "/ai-tutor", key: "tutor", icon: BotIcon, tone: "violet" },
      { href: "/quizzes", key: "quizzes", icon: ClipboardCheckIcon, tone: "blue" },
      { href: "/leaderboard", key: "leaderboard", icon: TrophyIcon, tone: "orange" },
      { href: "/account/profile", key: "profile", icon: UserRoundIcon, tone: "pink" },
      { href: "/account/settings", key: "settings", icon: SettingsIcon, tone: "dark" },
    ],
  },
  parent: {
    icon: UserRoundIcon,
    nav: [
      { href: "/dashboard", key: "dashboard", icon: LayoutDashboardIcon, tone: "lime" },
      { href: "/virtual-lab", key: "lab", icon: FlaskConicalIcon, tone: "teal" },
      { href: "/account/profile", key: "profile", icon: UserRoundIcon, tone: "pink" },
      { href: "/account/settings", key: "settings", icon: SettingsIcon, tone: "dark" },
    ],
  },
  teacher: {
    icon: UsersIcon,
    nav: [
      { href: "/teacher", key: "dashboard", icon: BarChart3Icon, tone: "lime" },
      { href: "/dashboard", key: "classes", icon: UsersIcon, tone: "blue" },
      { href: "/virtual-lab", key: "lab", icon: FlaskConicalIcon, tone: "teal" },
      { href: "/quizzes", key: "exams", icon: ClipboardCheckIcon, tone: "violet" },
      { href: "/courses", key: "courses", icon: BookOpenIcon, tone: "orange" },
      { href: "/library", key: "library", icon: LibraryIcon, tone: "pink" },
      { href: "/account/settings", key: "settings", icon: SettingsIcon, tone: "dark" },
    ],
  },
  admin: {
    icon: ShieldIcon,
    nav: [
      { href: "/admin", key: "overview", icon: ActivityIcon, tone: "lime" },
      { href: "/account", key: "users", icon: UsersIcon, tone: "blue" },
      { href: "/for-schools", key: "schools", icon: Building2Icon, tone: "teal" },
      { href: "/pricing", key: "pricing", icon: CreditCardIcon, tone: "violet" },
      { href: "/reactions", key: "reactions", icon: DatabaseIcon, tone: "orange" },
      { href: "/leaderboard", key: "activity", icon: TrophyIcon, tone: "pink" },
      { href: "/account/settings", key: "settings", icon: SettingsIcon, tone: "dark" },
    ],
  },
};

function resolveRole(userRole: string | undefined, fallbackRole: PanelRole): PanelRole {
  if (userRole === "admin") return "admin";
  if (userRole === "teacher" || userRole === "tutor") return "teacher";
  if (userRole === "parent") return "parent";
  if (userRole === "student") return "student";
  return fallbackRole;
}

const COLLAPSE_KEY = "kimyolab-sidebar-collapsed";
const readCollapsed = () => localStorage.getItem(COLLAPSE_KEY) === "1";
const subscribeCollapsed = (onChange: () => void) => {
  window.addEventListener(COLLAPSE_KEY, onChange);
  return () => window.removeEventListener(COLLAPSE_KEY, onChange);
};

export function PanelShell({
  role: fallbackRole = "student",
  children,
}: {
  role?: PanelRole;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const t = useTranslations("Panel");
  const header = useTranslations("HeaderV2");
  const { data: rawUser } = useSession();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const user = mounted ? rawUser : undefined;

  const effectiveRole = resolveRole(user?.role, fallbackRole);
  const config = ROLE_CONFIG[effectiveRole];
  const RoleIcon = config.icon;

  const initials = React.useMemo(() => {
    const name = user?.fullName?.trim();
    if (!name) return effectiveRole === "admin" ? "AD" : effectiveRole === "teacher" ? "US" : "OQ";
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((p: string) => p[0]?.toUpperCase() ?? "")
      .join("");
  }, [user?.fullName, effectiveRole]);

  const isItemActive = (href: string) =>
    href === "/account" || href === "/dashboard" || href === "/teacher" || href === "/admin"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  const title = t(`${effectiveRole}Title`);
  const current = config.nav.find((item) => isItemActive(item.href));
  const collapsed = React.useSyncExternalStore(subscribeCollapsed, readCollapsed, () => false);
  const toggleCollapsed = () => {
    localStorage.setItem(COLLAPSE_KEY, collapsed ? "0" : "1");
    window.dispatchEvent(new Event(COLLAPSE_KEY));
  };
  const close = (isDrawer: boolean) => () => isDrawer && setMobileOpen(false);

  const isAccountItem = (item: NavItem) => ["leaderboard", "profile", "settings", "activity"].includes(item.key);
  const groups = [
    { label: t("groupMain"), items: config.nav.filter((item) => !isAccountItem(item)) },
    { label: t("groupAccount"), items: config.nav.filter(isAccountItem) },
  ];

  const sidebarContent = (isDrawer = false) => {
    const mini = collapsed && !isDrawer;

    return (
      <div className="flex flex-col rounded-2xl border border-border bg-card shadow-card">
        <div className={cn("flex items-center gap-2 border-b border-border p-3", mini && "justify-center")}>
          {mini ? null : (
            <p className="flex min-w-0 flex-1 items-center gap-2 px-1 text-sm font-bold text-foreground">
              <RoleIcon className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="truncate">{title}</span>
            </p>
          )}
          {isDrawer ? null : (
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-expanded={!collapsed}
              aria-label={t(collapsed ? "expand" : "collapse")}
              title={t(collapsed ? "expand" : "collapse")}
              className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {collapsed ? <PanelLeftOpenIcon className="size-4" aria-hidden="true" /> : <PanelLeftCloseIcon className="size-4" aria-hidden="true" />}
            </button>
          )}
        </div>

        {/* Role navigation */}
        <nav aria-label={title} className="space-y-3 p-3">
          {groups.map((group) => (
            <div key={group.label} className="space-y-1">
              {mini ? null : (
                <p className="px-2 pb-0.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{group.label}</p>
              )}
              {group.items.map((item) => {
                const active = isItemActive(item.href);
                const linkNode = (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={close(isDrawer)}
                    aria-current={active ? "page" : undefined}
                    aria-label={mini ? t(item.key) : undefined}
                    title={mini ? t(item.key) : undefined}
                    className={cn(
                      "group relative flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors duration-200",
                      mini && "justify-center",
                      active
                        ? "bg-primary/12 text-primary before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-full before:bg-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <item.icon className="size-[18px] shrink-0 transition-transform group-hover:scale-110" aria-hidden="true" />
                    {mini ? null : <span className="min-w-0 flex-1 truncate">{t(item.key)}</span>}
                  </Link>
                );

                return isDrawer ? (
                  <SheetClose asChild key={item.href}>
                    {linkNode}
                  </SheetClose>
                ) : (
                  linkNode
                );
              })}
            </div>
          ))}
        </nav>

        {/* Signed-in person, pinned under the menu */}
        <div className={cn("flex items-center gap-3 border-t border-border p-3", mini && "justify-center")}>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#5c9120,#6a9f2b)] text-sm font-bold text-white" title={user?.fullName}>
            {initials}
          </span>
          {mini ? null : (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-foreground">{user?.fullName || title}</p>
              <p className="truncate text-xs font-medium text-muted-foreground">{t(effectiveRole)}</p>
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className={cn("flex gap-2 border-t border-border p-3", mini && "flex-col items-center")}>
          <Button asChild variant="accentGradient" size={mini ? "iconSm" : "sm"} className={mini ? undefined : "flex-1"}>
            <Link href="/virtual-lab" onClick={close(isDrawer)} aria-label={t("openLab")} title={t("openLab")}>
              <FlaskConicalIcon className="size-4" aria-hidden="true" />
              {mini ? null : <span className="truncate">{t("openLab")}</span>}
            </Link>
          </Button>
          <Button asChild variant="outline" size="iconSm">
            <Link href="/" onClick={close(isDrawer)} aria-label={t("home")} title={t("home")}>
              <HomeIcon className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="container-page max-w-[92rem] py-6 sm:py-8">
      {/* Mobile drawer trigger */}
      <div className="mb-5 flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 lg:hidden">
        <span className="inline-flex items-center gap-2 text-sm font-bold text-foreground">
          <RoleIcon className="size-4 text-primary" aria-hidden="true" />
          {title}
        </span>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" aria-expanded={mobileOpen}>
              <MenuIcon className="size-4" aria-hidden="true" />
              {t("menu")}
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[22rem] max-w-[92vw] overflow-y-auto p-4 sm:w-[25rem]">
            <SheetHeader className="mb-3 text-left">
              <SheetTitle className="text-lg font-bold">{title}</SheetTitle>
              <SheetDescription className="text-xs">{t("quickNav")}</SheetDescription>
            </SheetHeader>
            {sidebarContent(true)}
          </SheetContent>
        </Sheet>
      </div>

      <div className="lg:flex lg:items-start lg:gap-7">
        <aside
          className={cn(
            "no-scrollbar hidden transition-[width] duration-300 lg:sticky lg:top-24 lg:block lg:max-h-[calc(100dvh-6.5rem)] lg:shrink-0 lg:overflow-y-auto lg:pb-1",
            collapsed ? "lg:w-[5.5rem]" : "lg:w-72"
          )}
        >
          {sidebarContent(false)}
        </aside>
        <div className="min-w-0 flex-1">
          <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-[13px] font-medium text-muted-foreground">
            <Link href="/" className="rounded hover:text-foreground">{header("home")}</Link>
            <ChevronRightIcon className="size-3.5" aria-hidden="true" />
            <span>{title}</span>
            {current ? (
              <>
                <ChevronRightIcon className="size-3.5" aria-hidden="true" />
                <span aria-current="page" className="text-foreground">{t(current.key)}</span>
              </>
            ) : null}
          </nav>
          {children}
        </div>
      </div>
    </div>
  );
}
