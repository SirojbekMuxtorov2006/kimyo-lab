"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import {
  BookOpenIcon,
  BotIcon,
  CheckSquareIcon,
  FlaskConicalIcon,
  HomeIcon,
  LibraryIcon,
  MenuIcon,
  MessageCircleIcon,
  SearchIcon,
  UserRoundIcon,
} from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useSession } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { LocaleSwitcher } from "./locale-switcher";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Bosh sahifa", icon: HomeIcon },
  { href: "/courses", label: "Kurslar", icon: BookOpenIcon },
  { href: "/ai-tutor", label: "AI Yordamchi", icon: BotIcon },
  { href: "/virtual-lab", label: "Laboratoriya", icon: FlaskConicalIcon },
  { href: "/quizzes", label: "Testlar", icon: CheckSquareIcon },
  { href: "/tools", label: "Kutubxona", icon: LibraryIcon },
  { href: "/contact", label: "Aloqa", icon: MessageCircleIcon },
] as const;

const QUICK_SEARCH_LINKS = [
  { title: "Virtual Laboratoriya", subtitle: "Interaktiv kimyoviy tajribalar", href: "/virtual-lab" },
  { title: "AI Kimyo Ustoz & Masala Yechuvchi", subtitle: "Bosqichma-bosqich yechim va OCR", href: "/ai-tutor" },
  { title: "118 Element Davriy Jadvali", subtitle: "Bor modeli va solishtirish", href: "/periodic-table" },
  { title: "3D Molekula Studiyasi", subtitle: "H₂O, CH₄, benzol, etanol 3D", href: "/molecules" },
  { title: "Kalkulyator Pro & Reaksiyalar Ensiklopediyasi", subtitle: "Molar massa, Titrlash, Organik studiya", href: "/tools" },
  { title: "DTM / BMB, Milliy Sertifikat va Olimpiada", subtitle: "Vaqtli testlar va tahlil", href: "/quizzes" },
];

export function PublicHeader() {
  const t = useTranslations("Nav");
  const tLocale = useTranslations("Locale");
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const filteredLinks = QUICK_SEARCH_LINKS.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q);
  });

  return (
    <>
      <header data-slot="public-header" className="sticky top-0 z-50 w-full">
        <div
          className={cn(
            "transition-all duration-300",
            scrolled
              ? "border-b border-white/10 bg-[#071638]/95 shadow-[0_12px_40px_-16px_rgba(0,0,0,0.6)] backdrop-blur-xl"
              : "border-b border-white/5 bg-[#071638]/90 backdrop-blur-md"
          )}
        >
          <div className="container-page flex h-[4.5rem] items-center justify-between gap-2">
            {/* Brand Logo */}
            <Link
              href="/"
              className="group flex shrink-0 items-center gap-2 rounded-xl focus-visible:outline-2 focus-visible:outline-cyan-400"
              aria-label="Kimyo-Lab — Bosh sahifa"
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#20D7F5] via-[#2563EB] to-[#713CF4] p-[1px] shadow-[0_0_24px_-4px_rgba(32,215,245,0.6)]">
                <span className="flex size-full items-center justify-center rounded-[10px] bg-[#091A40]">
                  <FlaskConicalIcon className="size-4 text-[#20D7F5] transition-transform duration-300 group-hover:rotate-12" />
                </span>
              </span>
              <span className="flex flex-col leading-none">
                <span className="whitespace-nowrap text-[16px] font-black tracking-tight text-white sm:text-[17px]">
                  Kimyo<span className="text-[#20D7F5]">-Lab</span>
                </span>
                <span className="mt-0.5 hidden whitespace-nowrap text-[9.5px] font-medium tracking-wide text-slate-300/80 min-[380px]:block">
                  Chemistry Education Platform
                </span>
              </span>
            </Link>

            {/* Center Navigation */}
            <nav className="hidden items-center gap-0.5 xl:flex" aria-label={t("mobileTitle")}>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[12.5px] font-medium transition-all 2xl:gap-1.5 2xl:px-3.5 2xl:text-[13px]",
                      active
                        ? "border border-[#713CF4]/60 bg-gradient-to-r from-[#2563EB]/30 to-[#713CF4]/35 text-white shadow-[0_0_20px_-6px_rgba(113,60,244,0.8)]"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    <Icon className={cn("size-3.5 shrink-0", active ? "text-[#20D7F5]" : "text-slate-400")} aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right Controls */}
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Qidiruv"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition-colors hover:bg-white/15 hover:text-white"
              >
                <SearchIcon className="size-3.5" />
              </button>

              <div className="hidden shrink-0 text-white sm:block">
                <LocaleSwitcher short />
              </div>

              <div className="hidden shrink-0 md:block">
                <ThemeToggle />
              </div>

              {session ? (
                <Link
                  href="/account"
                  className="hidden shrink-0 whitespace-nowrap sm:inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#713CF4] px-3.5 py-2 text-[12.5px] font-semibold text-white shadow-[0_6px_24px_-6px_rgba(113,60,244,0.75)] transition-transform hover:scale-[1.02]"
                >
                  <UserRoundIcon className="size-3.5" />
                  <span className="max-w-[100px] truncate">{session.fullName}</span>
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="hidden shrink-0 whitespace-nowrap sm:inline-flex items-center rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-white/15"
                  >
                    Kirish
                  </Link>
                  <Link
                    href="/register"
                    className="hidden shrink-0 whitespace-nowrap sm:inline-flex items-center rounded-xl bg-gradient-to-r from-[#4F46E5] via-[#713CF4] to-[#6366F1] px-3.5 py-2 text-[12.5px] font-semibold text-white shadow-[0_8px_24px_-6px_rgba(113,60,244,0.8)] transition-all hover:brightness-110 active:scale-95"
                  >
                    Ro‘yxatdan o‘tish
                  </Link>
                </>
              )}

              {/* Mobile Drawer */}
              <div className="flex items-center xl:hidden">
                <Sheet open={open} onOpenChange={setOpen}>
                  <SheetTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-expanded={open}
                      className="size-9 rounded-xl border-white/15 bg-white/10 text-white hover:bg-white/20"
                    >
                      <MenuIcon className="size-5" aria-hidden="true" />
                      <span className="sr-only">{t("mobileTitle")}</span>
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="right" className="w-[19.5rem] gap-0 overflow-y-auto border-l border-white/10 bg-[#071638] p-0 text-white">
                    <SheetHeader className="mt-2 px-5">
                      <SheetTitle className="text-left text-lg font-black text-white">
                        Kimyo<span className="text-[#20D7F5]">-Lab</span>
                      </SheetTitle>
                      <SheetDescription className="text-left text-slate-400">
                        Chemistry Education Platform
                      </SheetDescription>
                    </SheetHeader>
                    <nav className="mt-4 flex flex-col gap-1 border-t border-white/10 px-3 pt-4" aria-label={t("mobileTitle")}>
                      {NAV_ITEMS.map((item) => {
                        const Icon = item.icon;
                        return (
                          <SheetClose asChild key={item.href}>
                            <Link
                              href={item.href}
                              className={cn(
                                "flex items-center gap-3 rounded-xl px-3.5 py-3 text-[14px] font-semibold transition-colors",
                                isActive(item.href)
                                  ? "bg-gradient-to-r from-[#2563EB] to-[#713CF4] text-white"
                                  : "text-slate-300 hover:bg-white/10 hover:text-white"
                              )}
                            >
                              <Icon className="size-4" aria-hidden="true" />
                              {item.label}
                            </Link>
                          </SheetClose>
                        );
                      })}
                    </nav>
                    <div className="mt-6 space-y-3 border-t border-white/10 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{tLocale("label")}</p>
                      <LocaleSwitcher className="w-full justify-between" />
                      <div className="grid grid-cols-2 gap-2 pt-2">
                        <SheetClose asChild>
                          <Link
                            href="/login"
                            className="inline-flex items-center justify-center rounded-xl border border-white/20 py-2.5 text-sm font-semibold text-white"
                          >
                            Kirish
                          </Link>
                        </SheetClose>
                        <SheetClose asChild>
                          <Link
                            href="/register"
                            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#2563EB] to-[#713CF4] py-2.5 text-sm font-semibold text-white"
                          >
                            Ro‘yxatdan o‘tish
                          </Link>
                        </SheetClose>
                      </div>
                    </div>
                  </SheetContent>
                </Sheet>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Global Search Modal */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Kimyo-Lab bo‘ylab tezkor qidiruv</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="relative">
              <SearchIcon className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Qidiruv... (masalan: H₂O, reaksiya, test, kalkulyator...)"
                className="pl-10"
              />
            </div>
            <div className="space-y-1.5">
              {filteredLinks.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    router.push(item.href);
                  }}
                  className="flex w-full items-center justify-between rounded-xl border border-border/70 bg-muted/30 px-3.5 py-2.5 text-left transition-colors hover:border-primary/40 hover:bg-primary/5"
                >
                  <div>
                    <p className="text-sm font-bold text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.subtitle}</p>
                  </div>
                  <span className="text-xs font-semibold text-primary">Ochish →</span>
                </button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
