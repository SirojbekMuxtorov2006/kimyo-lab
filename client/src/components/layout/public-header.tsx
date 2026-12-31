"use client";

import { LogoMark } from "@/components/shared/logo";
import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  AtomIcon,
  BookOpenIcon,
  BotIcon,
  CheckSquareIcon,
  FlaskConicalIcon,
  HomeIcon,
  LibraryIcon,
  MenuIcon,
  MessageCircleIcon,
  SearchIcon,
  SparklesIcon,
  TrophyIcon,
  type LucideIcon,
} from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useSession } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { AccountMenu } from "./account-menu";
import { LocaleSwitcher } from "./locale-switcher";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";

export function PublicHeader() {
  const t = useTranslations("Nav");
  const th = useTranslations("HeaderV2");
  const tLocale = useTranslations("Locale");
  const locale = useLocale();
  const emptyLabel = locale === "ru" ? "Ничего не найдено" : locale === "en" ? "Nothing found" : "Hech narsa topilmadi";
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navItems = [
    { href: "/", label: th("home"), icon: HomeIcon },
    { href: "/courses", label: th("courses"), icon: BookOpenIcon },
    { href: "/ai-tutor", label: th("aiTutor"), icon: BotIcon },
    { href: "/virtual-lab", label: th("lab"), icon: FlaskConicalIcon },
    { href: "/quizzes", label: th("quizzes"), icon: CheckSquareIcon },
    { href: "/library", label: th("library"), icon: LibraryIcon },
    { href: "/leaderboard", label: th("leaderboard"), icon: TrophyIcon },
    { href: "/contact", label: th("contact"), icon: MessageCircleIcon },
  ] as const;

  const desktopItems = navItems.filter((item) => ["/virtual-lab", "/quizzes", "/courses", "/ai-tutor"].includes(item.href));

  const quickSearchLinks: { title: string; subtitle: string; href: string; icon: LucideIcon }[] = [
    ...(locale === "ru"
      ? [["Каталог реакций", "/reactions"], ["Учебные задачи", "/tasks"], ["Лабораторный справочник", "/handbook"]]
      : locale === "en"
        ? [["Reaction catalogue", "/reactions"], ["Study tasks", "/tasks"], ["Lab handbook", "/handbook"]]
        : [["Reaksiyalar katalogi", "/reactions"], ["O‘quv masalalari", "/tasks"], ["Laboratoriya qo‘llanmasi", "/handbook"]]
    ).map(([title, href]) => ({ title, subtitle: "", href, icon: LibraryIcon })),
    { title: th("quickLinks.labTitle"), subtitle: th("quickLinks.labSub"), href: "/virtual-lab", icon: FlaskConicalIcon },
    { title: th("quickLinks.aiTitle"), subtitle: th("quickLinks.aiSub"), href: "/ai-tutor", icon: BotIcon },
    { title: th("quickLinks.periodicTitle"), subtitle: th("quickLinks.periodicSub"), href: "/periodic-table", icon: AtomIcon },
    { title: th("quickLinks.moleculesTitle"), subtitle: th("quickLinks.moleculesSub"), href: "/molecules", icon: SparklesIcon },
    { title: th("quickLinks.libraryTitle"), subtitle: th("quickLinks.librarySub"), href: "/library", icon: LibraryIcon },
    { title: th("quickLinks.toolsTitle"), subtitle: th("quickLinks.toolsSub"), href: "/tools", icon: CheckSquareIcon },
    { title: th("quickLinks.quizzesTitle"), subtitle: th("quickLinks.quizzesSub"), href: "/quizzes", icon: CheckSquareIcon },
    { title: th("quickLinks.leaderboardTitle"), subtitle: th("quickLinks.leaderboardSub"), href: "/leaderboard", icon: TrophyIcon },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const filteredLinks = quickSearchLinks.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q);
  });

  return (
    <>
      <header
        data-slot="public-header"
        className={cn(
          "sticky top-0 z-50 w-full transition-shadow duration-300 after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:bg-gradient-to-r after:from-lime-400 after:via-sky-500 after:to-violet-500",
          scrolled ? "shadow-[0_18px_44px_-28px_rgba(15,23,42,0.45)]" : ""
        )}
      >
        <div
          className={cn(
            "border-b border-border/70 backdrop-blur-xl transition-colors duration-300",
            scrolled ? "bg-card/88" : "bg-card/75"
          )}
        >
          <div className="container-page flex h-[68px] max-w-[88rem] items-center justify-between gap-3">
            <Link
              href="/"
              className="group flex shrink-0 items-center gap-2.5 rounded-2xl focus-visible:outline-2 focus-visible:outline-ring"
              aria-label={`3lab — ${th("home")}`}
            >
              <LogoMark className="size-10 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105" />
              <span className="flex flex-col leading-none">
                <span className="whitespace-nowrap text-[18px] font-black tracking-tight text-foreground">
                  3<span className="text-primary">lab</span>
                </span>
                <span className="mt-1 hidden whitespace-nowrap text-[9.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground min-[420px]:block 2xl:hidden xl:block">
                  {th("subtitle")}
                </span>
              </span>
            </Link>

            <nav className="hidden min-w-0 items-center gap-1 rounded-full border border-border/70 bg-background/60 p-1 xl:flex" aria-label={t("mobileTitle")}>
              {desktopItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group/nav inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-[13.5px] font-bold transition-all duration-200",
                      active
                        ? "bg-card text-foreground shadow-[0_8px_18px_-12px_rgba(15,23,42,0.35)] ring-1 ring-primary/25"
                        : "text-muted-foreground hover:bg-card/80 hover:text-foreground"
                    )}
                  >
                    <item.icon
                      className={cn(
                        "size-4 transition-transform duration-200 group-hover/nav:-rotate-6 group-hover/nav:scale-110",
                        active ? "text-primary" : "text-muted-foreground/80 group-hover/nav:text-primary"
                      )}
                      aria-hidden="true"
                    />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex shrink-0 items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSearchOpen(true)}
                aria-label={th("searchLabel")}
                className="h-10 gap-1.5 rounded-xl border-border/80 bg-card/70 px-2.5 text-foreground shadow-none hover:bg-accent/70 2xl:px-3.5"
              >
                <SearchIcon className="size-4" aria-hidden="true" />
                <span className="hidden text-xs font-semibold text-muted-foreground 2xl:inline">{th("searchLabel")}</span>
                <kbd className="hidden rounded-md border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground 2xl:inline-block">
                  ⌘K
                </kbd>
              </Button>

              <div className="hidden shrink-0 sm:block">
                <LocaleSwitcher short />
              </div>

              <div className="hidden shrink-0 md:block">
                <ThemeToggle />
              </div>

              {session ? (
                <AccountMenu name={session.fullName} />
              ) : (
                <>
                  <Button asChild variant="outline" size="sm" className="hidden h-10 px-4 sm:inline-flex">
                    <Link href="/login">{th("login")}</Link>
                  </Button>
                  <Button asChild variant="accentGradient" size="sm" className="hidden h-10 px-5 sm:inline-flex">
                    <Link href="/register">{th("register")}</Link>
                  </Button>
                </>
              )}

              <div className="flex items-center xl:hidden">
                <Sheet open={open} onOpenChange={setOpen}>
                  <SheetTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-expanded={open}
                      className="size-10 rounded-xl border-border/80 bg-card/70 text-foreground shadow-none"
                    >
                      <MenuIcon className="size-5" aria-hidden="true" />
                      <span className="sr-only">{t("mobileTitle")}</span>
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="right" className="w-[20rem] gap-0 overflow-y-auto border-l border-border bg-card p-0 text-foreground">
                    <SheetHeader className="px-5 pb-2 pt-5">
                      <SheetTitle className="flex items-center gap-2.5 text-left text-lg font-black text-foreground">
                        <LogoMark className="size-9" />
                        3<span className="-ml-1 text-primary">lab</span>
                      </SheetTitle>
                      <SheetDescription className="text-left text-xs text-muted-foreground">
                        {th("subtitle")}
                      </SheetDescription>
                    </SheetHeader>
                    <nav className="mt-3 flex flex-col gap-1 border-t border-border px-3 pt-4" aria-label={t("mobileTitle")}>
                      {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <SheetClose asChild key={item.href}>
                            <Link
                              href={item.href}
                              className={cn(
                                "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[14px] font-bold transition-all",
                                isActive(item.href)
                                  ? "bg-[linear-gradient(120deg,#84cc16,#4d7c0f)] text-white shadow-[0_10px_22px_-12px_rgba(101,163,13,0.8)]"
                                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
                              )}
                            >
                              <span
                                className={cn(
                                  "grid size-8 place-items-center rounded-xl",
                                  isActive(item.href) ? "bg-white/20 text-white" : "bg-muted text-foreground"
                                )}
                              >
                                <Icon className="size-4" aria-hidden="true" />
                              </span>
                              {item.label}
                            </Link>
                          </SheetClose>
                        );
                      })}
                    </nav>
                    <div className="mt-6 space-y-3 border-t border-border p-4">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{tLocale("label")}</p>
                      <LocaleSwitcher className="w-full justify-between" />
                      {!session ? (
                        <div className="grid grid-cols-2 gap-2 pt-2">
                          <SheetClose asChild>
                            <Link
                              href="/login"
                              className="inline-flex items-center justify-center rounded-xl border border-border py-2.5 text-sm font-bold text-foreground transition hover:bg-accent"
                            >
                              {th("login")}
                            </Link>
                          </SheetClose>
                          <SheetClose asChild>
                            <Link
                              href="/register"
                              className="btn-brand inline-flex items-center justify-center rounded-xl py-2.5 text-sm font-bold text-white"
                            >
                              {th("register")}
                            </Link>
                          </SheetClose>
                        </div>
                      ) : null}
                    </div>
                  </SheetContent>
                </Sheet>
              </div>
            </div>
          </div>
        </div>
      </header>

      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="max-w-lg overflow-hidden rounded-3xl p-0">
          <div className="bg-[linear-gradient(120deg,rgba(132,204,22,0.16),rgba(59,130,246,0.12),rgba(139,92,246,0.12))] px-6 pb-4 pt-6">
            <DialogHeader>
              <DialogTitle className="text-lg font-black">{th("searchDialogTitle")}</DialogTitle>
            </DialogHeader>
            <div className="relative mt-3">
              <SearchIcon className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={th("searchPlaceholder")}
                className="h-11 rounded-2xl border-border/80 bg-card pl-10 shadow-sm"
              />
            </div>
          </div>
          <div className="max-h-[22rem] space-y-1.5 overflow-y-auto px-4 pb-4">
            {filteredLinks.length ? (
              filteredLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      router.push(item.href);
                    }}
                    className="group flex w-full items-center gap-3 rounded-2xl border border-transparent px-3 py-2.5 text-left transition-all hover:border-primary/25 hover:bg-accent/70"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-foreground">{item.title}</span>
                      <span className="block truncate text-xs text-muted-foreground">{item.subtitle}</span>
                    </span>
                    <span className="text-xs font-bold text-primary opacity-0 transition-opacity group-hover:opacity-100">
                      {th("openAction")}
                    </span>
                  </button>
                );
              })
            ) : (
              <p className="px-3 py-8 text-center text-sm text-muted-foreground">{emptyLabel}</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
