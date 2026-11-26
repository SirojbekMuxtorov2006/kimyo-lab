"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangleIcon,
  AwardIcon,
  BellIcon,
  BookOpenIcon,
  BotIcon,
  CheckCircle2Icon,
  CheckSquareIcon,
  CreditCardIcon,
  CrownIcon,
  FlaskConicalIcon,
  GiftIcon,
  LayoutDashboardIcon,
  LibraryIcon,
  PlayIcon,
  SearchIcon,
  SettingsIcon,
  StarIcon,
  TrophyIcon,
  UserRoundIcon,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Link, useRouter } from "@/i18n/navigation";
import { useSession } from "@/lib/api/client";
import { cn } from "@/lib/utils";

const SIDEBAR_ITEMS = [
  { href: "/account", label: "Boshqaruv paneli", icon: LayoutDashboardIcon, active: true },
  { href: "/account", label: "Mening profilim", icon: UserRoundIcon },
  { href: "/courses", label: "Kurslar", icon: BookOpenIcon },
  { href: "/quizzes", label: "Testlar", icon: CheckSquareIcon },
  { href: "/virtual-lab", label: "Laboratoriya", icon: FlaskConicalIcon },
  { href: "/ai-tutor", label: "AI Yordamchi", icon: BotIcon },
  { href: "/tools", label: "Kutubxona", icon: LibraryIcon },
  { href: "/quizzes", label: "Reyting", icon: TrophyIcon },
  { href: "/pricing", label: "To‘lovlar", icon: CreditCardIcon },
  { href: "/account", label: "Sozlamalar", icon: SettingsIcon },
] as const;

const MINI_SPARK = [
  { d: "1", v: 32 },
  { d: "2", v: 46 },
  { d: "3", v: 41 },
  { d: "4", v: 64 },
  { d: "5", v: 58 },
  { d: "6", v: 78 },
  { d: "7", v: 85 },
];

type PeriodKey = "Hafta" | "Oy" | "3 oy" | "Yil";

const DYNAMICS_DATA: Record<PeriodKey, { label: string; score: number }[]> = {
  Hafta: [
    { label: "Dush", score: 24 },
    { label: "Sesh", score: 38 },
    { label: "Chor", score: 34 },
    { label: "Pay", score: 54 },
    { label: "Jum", score: 66 },
    { label: "Shan", score: 78 },
    { label: "Yak", score: 92 },
  ],
  Oy: [
    { label: "1-hafta", score: 45 },
    { label: "2-hafta", score: 62 },
    { label: "3-hafta", score: 74 },
    { label: "4-hafta", score: 92 },
  ],
  "3 oy": [
    { label: "Sent", score: 52 },
    { label: "Okt", score: 71 },
    { label: "Noy", score: 92 },
  ],
  Yil: [
    { label: "Q1", score: 42 },
    { label: "Q2", score: 64 },
    { label: "Q3", score: 81 },
    { label: "Q4", score: 92 },
  ],
};

const WEAK_TOPICS = [
  { name: "Organik kimyo", percent: 40, barClass: "from-amber-400 to-orange-500", href: "/tools" },
  { name: "Kimyoviy reaksiyalar", percent: 60, barClass: "from-amber-400 to-yellow-500", href: "/tools" },
  { name: "Eritmalar", percent: 70, barClass: "from-blue-500 to-cyan-400", href: "/tools" },
];

const RECOMMENDED = [
  { title: "Kimyoviy reaksiyalar", meta: "7–8 daqiqa · 95%", href: "/virtual-lab", gradient: "from-amber-500 to-rose-600" },
  { title: "Periodik jadval", meta: "10 daqiqa · 98%", href: "/periodic-table", gradient: "from-sky-500 to-indigo-600" },
  { title: "Molekulyar tuzilish", meta: "12 daqiqa · 97%", href: "/molecules", gradient: "from-violet-600 to-cyan-500" },
];

export function StudentDashboardPreview() {
  const { data: session } = useSession();
  const router = useRouter();
  const [period, setPeriod] = React.useState<PeriodKey>("Hafta");
  const [search, setSearch] = React.useState("");
  const [rewardClaimed, setRewardClaimed] = React.useState(false);
  const [bonusXp, setBonusXp] = React.useState(0);

  const displayName = session?.fullName ?? "Azizbek Karimov";
  const firstName = displayName.split(" ")[0];
  const roleLabel = session ? (session.role === "teacher" ? "O‘qituvchi" : session.role === "admin" ? "Admin" : "O‘quvchi") : "O‘quvchi (Demo)";
  const xpValue = 12450 + bonusXp;
  const xpPercent = Math.min(100, Math.round((xpValue / 15000) * 100));

  function handleClaimReward() {
    if (rewardClaimed) {
      toast.info("Bugungi kunlik mukofot allaqachon olingan!");
      return;
    }
    setRewardClaimed(true);
    setBonusXp((v) => v + 500);
    toast.success("+500 XP kunlik mukofot hisobingizga qo‘shildi!");
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = search.trim().toLowerCase();
    if (!q) return;
    if (q.includes("test") || q.includes("dtm") || q.includes("olimp")) {
      router.push("/quizzes");
    } else if (q.includes("h2o") || q.includes("molek")) {
      router.push("/molecules");
    } else if (q.includes("lab") || q.includes("tajriba")) {
      router.push("/virtual-lab");
    } else {
      router.push("/tools");
    }
  }

  return (
    <section className="py-6 sm:py-10">
      <div className="container-page">
        <div className="overflow-hidden rounded-[28px] border border-[#DCE3F6] bg-[#F4F6FF] shadow-[0_24px_80px_-28px_rgba(7,22,56,0.22)] dark:border-border dark:bg-[#0B1220]">
          <div className="grid lg:grid-cols-12">
            {/* LEFT NAVY SIDEBAR */}
            <aside className="flex flex-col justify-between bg-gradient-to-b from-[#071638] via-[#0B1B42] to-[#091533] p-5 text-white lg:col-span-3 xl:col-span-2">
              <div>
                <div className="flex items-center gap-2.5 px-2 pb-5">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#20D7F5] to-[#713CF4]">
                    <FlaskConicalIcon className="size-4 text-white" />
                  </span>
                  <span className="text-[16px] font-black tracking-tight">
                    Kimyo<span className="text-[#20D7F5]">-Lab</span>
                  </span>
                </div>

                <nav className="flex gap-1.5 overflow-x-auto pb-2 lg:grid lg:grid-cols-1 lg:gap-1 lg:overflow-visible lg:pb-0" aria-label="Dashboard menyusi">
                  {SIDEBAR_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.label}
                        href={item.href}
                        className={cn(
                          "flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-[12.5px] font-medium transition-all lg:gap-2.5 lg:py-2.5 lg:text-[13px]",
                          "active" in item && item.active
                            ? "bg-gradient-to-r from-[#4F46E5] to-[#713CF4] font-semibold text-white shadow-[0_8px_22px_-6px_rgba(113,60,244,0.85)]"
                            : "text-slate-300 hover:bg-white/10 hover:text-white"
                        )}
                      >
                        <Icon className="size-4 shrink-0" aria-hidden="true" />
                        <span className="whitespace-nowrap lg:truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>

              {/* Pro Subscription Card */}
              <div className="mt-6 rounded-2xl border border-white/10 bg-gradient-to-br from-[#1C2A5E] via-[#262063] to-[#141E46] p-4">
                <div className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-amber-400/20 text-amber-400">
                    <CrownIcon className="size-4" />
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-white">Pro obuna</p>
                    <p className="text-[10.5px] text-slate-300">Yanada ko‘proq imkoniyatlar!</p>
                  </div>
                </div>
                <Link
                  href="/pricing"
                  className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#713CF4] py-2 text-xs font-bold text-white shadow-sm transition-all hover:brightness-110"
                >
                  Faollashtirish
                </Link>
              </div>
            </aside>

            {/* MAIN DASHBOARD AREA */}
            <div className="min-w-0 space-y-5 p-4 sm:p-6 lg:col-span-9 xl:col-span-10">
              {/* Dashboard Topbar */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:max-w-md">
                  <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#687694]" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Qidiruv... (masalan: H₂O, reaksiya, test...)"
                    className="h-10 w-full rounded-xl border border-[#DCE3F6] bg-card pl-10 pr-4 text-xs text-foreground placeholder:text-muted-foreground focus:border-[#713CF4] focus:outline-none dark:border-border"
                  />
                </form>

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => toast.info("3 ta yangi bildirishnoma: DTM mock testi va kunlik vazifa tayyor!")}
                    aria-label="Bildirishnomalar"
                    className="relative inline-flex size-10 items-center justify-center rounded-xl border border-[#DCE3F6] bg-card text-foreground transition-colors hover:border-[#713CF4]/40 dark:border-border"
                  >
                    <BellIcon className="size-4" />
                    <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                      3
                    </span>
                  </button>

                  <Link
                    href="/account"
                    className="flex items-center gap-2.5 rounded-xl border border-[#DCE3F6] bg-card px-3 py-1.5 transition-colors hover:border-[#713CF4]/40 dark:border-border"
                  >
                    <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-[#2563EB] to-[#713CF4] text-xs font-black text-white">
                      {firstName.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="leading-tight">
                      <p className="text-xs font-bold text-foreground">{displayName}</p>
                      <p className="text-[10.5px] text-muted-foreground">{roleLabel}</p>
                    </div>
                  </Link>
                </div>
              </div>

              {/* Row 1: Welcome + Today Progress + Daily Reward */}
              <div className="grid gap-4 xl:grid-cols-12">
                {/* Welcome Card */}
                <div className="flex flex-col justify-between rounded-2xl border border-[#E2E8F8] bg-card p-5 shadow-sm dark:border-border xl:col-span-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-blue-600 to-violet-600 text-2xl font-black text-white shadow-md">
                        {firstName.slice(0, 1).toUpperCase()}
                      </div>
                      <div>
                        <h2 className="text-lg font-extrabold text-foreground sm:text-xl">
                          Assalomu alaykum, {firstName}! 👋
                        </h2>
                        <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                          Kimyo olamida yangi marralarni zabt etishga tayyormisiz?
                        </p>
                      </div>
                    </div>
                    <span className="hidden size-12 shrink-0 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-500 sm:flex">
                      <AwardIcon className="size-7" />
                    </span>
                  </div>

                  <div className="mt-5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                        Sizning darajangiz:
                        <StarIcon className="size-3.5 fill-amber-400 text-amber-400" />
                        <strong className="text-[#713CF4] dark:text-violet-400">Master Chemist</strong>
                      </span>
                      <span className="font-mono font-bold text-muted-foreground">
                        XP: {xpValue.toLocaleString()} / 15,000
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#2563EB] via-[#713CF4] to-[#20D7F5] transition-all duration-500"
                        style={{ width: `${xpPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Today Progress Purple Card */}
                <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#4F46E5] via-[#6D28D9] to-[#2563EB] p-5 text-white shadow-[0_14px_34px_-12px_rgba(113,60,244,0.65)] xl:col-span-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold text-indigo-100">Bugungi progress</p>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="text-3xl font-black">85%</span>
                        <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-bold text-[#20D7F5]">
                          ↑ +12%
                        </span>
                      </div>
                    </div>
                    <TrophyIcon className="size-7 text-amber-300" />
                  </div>
                  <div className="mt-2 h-16 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={MINI_SPARK}>
                        <Line type="monotone" dataKey="v" stroke="#20D7F5" strokeWidth={2.5} dot={{ r: 2.5, fill: "#ffffff" }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Daily Reward Card */}
                <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B1B42] via-[#1E1B5E] to-[#3B1D7A] p-5 text-white shadow-md xl:col-span-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-extrabold">Kunlik mukofot</p>
                      <p className="mt-1 text-xs text-indigo-200">
                        Bugun <strong className="text-white">500 XP</strong> olish uchun!
                      </p>
                    </div>
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
                      <GiftIcon className="size-6" />
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleClaimReward}
                    className={cn(
                      "mt-4 inline-flex w-full items-center justify-center rounded-xl py-2.5 text-xs font-bold transition-all active:scale-95",
                      rewardClaimed
                        ? "bg-emerald-500/25 text-emerald-200"
                        : "bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white shadow-sm hover:brightness-110"
                    )}
                  >
                    {rewardClaimed ? "Mukofot olindi ✓" : "Mukofot olish →"}
                  </button>
                </div>
              </div>

              {/* Row 2: 4 Statistics Cards */}
              <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: "Tugatilgan darslar", value: "24", delta: "↑ +2", icon: BookOpenIcon, iconCls: "bg-blue-500/10 text-blue-600" },
                  { label: "Test natijalari", value: "92%", delta: "↑ +3%", icon: CheckCircle2Icon, iconCls: "bg-emerald-500/10 text-emerald-600" },
                  { label: "Umumiy XP", value: xpValue.toLocaleString(), delta: `↑ +${480 + bonusXp}`, icon: FlaskConicalIcon, iconCls: "bg-violet-500/10 text-violet-600" },
                  { label: "Reytingdagi o‘rin", value: "#12", delta: "↑ +1", icon: TrophyIcon, iconCls: "bg-amber-500/10 text-amber-600" },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="flex items-center gap-3.5 rounded-2xl border border-[#E2E8F8] bg-card p-4 shadow-sm dark:border-border"
                    >
                      <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", stat.iconCls)}>
                        <Icon className="size-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[11.5px] font-medium text-muted-foreground">{stat.label}</p>
                        <div className="mt-0.5 flex items-baseline gap-2">
                          <span className="text-xl font-black text-foreground">{stat.value}</span>
                          <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">{stat.delta}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Row 3: Learning Analytics + Weak Topics + Recommended Lessons */}
              <div className="grid gap-4 xl:grid-cols-12">
                {/* Learning Dynamics Line Chart */}
                <div className="rounded-2xl border border-[#E2E8F8] bg-card p-5 shadow-sm dark:border-border xl:col-span-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-foreground">O‘qish dinamikasi</h3>
                    <div className="flex items-center gap-1 rounded-lg bg-muted p-0.5">
                      {(["Hafta", "Oy", "3 oy", "Yil"] as const).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPeriod(p)}
                          className={cn(
                            "rounded-md px-2.5 py-1 text-[11px] font-bold transition-all",
                            period === p
                              ? "bg-[#2563EB] text-white shadow-xs"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={DYNAMICS_DATA[period]} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                        <defs>
                          <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563EB" stopOpacity={0.28} />
                            <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                        <Tooltip formatter={(val) => [`${val}%`, "O‘zlashtirish"]} />
                        <Area
                          type="monotone"
                          dataKey="score"
                          stroke="#2563EB"
                          strokeWidth={2.5}
                          fill="url(#scoreFill)"
                          dot={{ r: 3.5, fill: "#2563EB", stroke: "#ffffff", strokeWidth: 1.5 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Weak Topics */}
                <div className="rounded-2xl border border-[#E2E8F8] bg-card p-5 shadow-sm dark:border-border xl:col-span-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangleIcon className="size-4 text-rose-500" />
                    <h3 className="text-sm font-extrabold text-foreground">Zaif mavzular</h3>
                  </div>
                  <p className="mt-1 text-[11.5px] font-semibold text-amber-600 dark:text-amber-400">
                    Ehtibor bering!
                  </p>

                  <div className="mt-4 space-y-4">
                    {WEAK_TOPICS.map((topic) => (
                      <Link key={topic.name} href={topic.href} className="block group">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-foreground group-hover:text-primary">{topic.name}</span>
                          <span className="font-mono font-bold text-foreground">{topic.percent}%</span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${topic.barClass}`}
                            style={{ width: `${topic.percent}%` }}
                          />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Recommended Lessons */}
                <div className="rounded-2xl border border-[#E2E8F8] bg-card p-5 shadow-sm dark:border-border xl:col-span-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-foreground">Tavsiya etilgan darslar</h3>
                    <Link href="/courses" className="text-xs font-bold text-[#2563EB] hover:underline">
                      Barchasi →
                    </Link>
                  </div>

                  <div className="mt-3.5 space-y-2.5">
                    {RECOMMENDED.map((lesson) => (
                      <Link
                        key={lesson.title}
                        href={lesson.href}
                        className="group flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/30 p-2.5 transition-all hover:border-[#713CF4]/40 hover:bg-primary/5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${lesson.gradient} text-white shadow-sm`}>
                            <FlaskConicalIcon className="size-5" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-foreground group-hover:text-[#713CF4]">
                              {lesson.title}
                            </p>
                            <p className="text-[11px] text-muted-foreground">{lesson.meta}</p>
                          </div>
                        </div>
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#713CF4]/10 text-[#713CF4] transition-colors group-hover:bg-[#713CF4] group-hover:text-white">
                          <PlayIcon className="ml-0.5 size-3.5 fill-current" />
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
