"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AtomIcon,
  BotIcon,
  CalculatorIcon,
  CheckCircle2Icon,
  FlameIcon,
  FlaskConicalIcon,
  GraduationCapIcon,
  Loader2Icon,
  LogOutIcon,
  MailWarningIcon,
  ShapesIcon,
  ShieldIcon,
  SparklesIcon,
  TrophyIcon,
  Trash2Icon,
  UserRoundIcon,
} from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { IconBadge } from "@/components/shared/icon-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, ApiError, useSession, useSetSession, type SessionUser } from "@/lib/api/client";
import { routing, localeNames, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { quizById } from "@/data/quizzes";
import { ClassroomPortal } from "./classroom-portal";
import { AdminDashboard, ParentDashboard, StudentExtras, TeacherDashboard } from "./role-dashboards";

interface Stats {
  reactions: number;
  attempts: number;
  completed: number;
  avgScore: number | null;
  quizzes: number;
  quizAvg: number | null;
}

interface QuizResult {
  id: string;
  quizId: string;
  correct: number;
  total: number;
  score: number;
  createdAt: string;
}

interface LabResult {
  id: string;
  scenario: string;
  mode: "demo" | "practice" | "free" | "exam";
  score: number | null;
  success: boolean;
  stepsDone: number;
  stepsTotal: number;
  mistakes: number;
  createdAt: string;
}

interface AdminOverview {
  counts: { users: number; teachers: number; messages: number; subscribers: number; labAttempts: number };
  messages: { id: string; name: string; email: string; role: string; message: string; createdAt: string }[];
}

const card = "rounded-[20px] border border-border bg-card p-5 shadow-card sm:p-6";

export function AccountDashboard() {
  const t = useTranslations("Account");
  const { data: user, isLoading } = useSession();
  // the server never knows the session, so the first client render must match it
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  if (!mounted || isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center gap-2 text-muted-foreground">
        <Loader2Icon className="size-5 animate-spin" aria-hidden="true" /> {t("loading")}
      </div>
    );
  }

  if (!user) return <GuestDashboard />;

  if (user.role === "student") return <Dashboard user={user} />;

  return (
    <div className="space-y-6">
      {user.role === "parent" ? <ParentDashboard user={user} /> : null}
      {user.role === "teacher" || user.role === "tutor" ? (
        <>
          <TeacherDashboard user={user} />
          <ClassroomPortal user={user} />
        </>
      ) : null}
      {user.role === "admin" ? (
        <>
          <AdminDashboard user={user} />
          <AdminPanel />
        </>
      ) : null}
      {user.role === "school_admin" || user.role === "district_admin" ? <Dashboard user={user} /> : (
        <>
          <div className="grid gap-6 lg:grid-cols-2">
            <ProfileForm user={user} />
            <PasswordForm />
          </div>
          <LogoutButton />
          <DeleteAccount />
        </>
      )}
    </div>
  );
}

function GuestDashboard() {
  const t = useTranslations("Panel");
  const tExtra = useTranslations("SecondaryPages.accountExtra");

  return (
    <div className="space-y-8">
      <section className="paper-grid flex flex-col items-center gap-4 rounded-[20px] border border-border bg-card px-6 py-12 text-center">
        <IconBadge icon={UserRoundIcon} className="!size-24" />
        <h1 className="mt-2 max-w-xl font-heading text-2xl font-extrabold leading-snug text-foreground sm:text-3xl">{t("guestTitle")}</h1>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{t("guestText")}</p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button asChild variant="accentGradient">
            <Link href="/login?next=/dashboard">{t("signIn")}</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/register">{t("register")}</Link>
          </Button>
        </div>
      </section>
      <QuickModules title={tExtra("quickModulesTitle")} />
    </div>
  );
}

const MODULES = [
  { href: "/ai-tutor", key: "mAi", icon: BotIcon, tone: "violet", wash: "from-sky-500/15" },
  { href: "/virtual-lab", key: "mLab", icon: FlaskConicalIcon, tone: "lime", wash: "from-blue-500/20" },
  { href: "/molecules", key: "mMol", icon: ShapesIcon, tone: "blue", wash: "from-sky-500/15" },
  { href: "/periodic-table", key: "mPer", icon: AtomIcon, tone: "teal", wash: "from-teal-500/15" },
  { href: "/library", key: "mLib", icon: CalculatorIcon, tone: "pink", wash: "from-pink-500/15" },
  { href: "/leaderboard", key: "mQuiz", icon: GraduationCapIcon, tone: "orange", wash: "from-amber-500/15" },
] as const;

function QuickModules({ title }: { title: string }) {
  const tExtra = useTranslations("SecondaryPages.accountExtra");

  return (
    <section>
      <h2 className="font-heading text-lg font-extrabold text-foreground">{title}</h2>
      <div className="mt-4 grid gap-x-4 gap-y-4 sm:grid-cols-2 xl:grid-cols-3">
        {MODULES.map((mod) => (
          <Link
            key={mod.href}
            href={mod.href}
            className={cn("group rounded-3xl border border-border bg-card bg-gradient-to-br to-transparent to-60% p-5 shadow-card", mod.wash)}
          >
            <IconBadge icon={mod.icon} tone={mod.tone} className="!size-14" />
            <p className="mt-4 text-[15px] font-bold text-foreground group-hover:text-primary">{tExtra(`${mod.key}Title`)}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{tExtra(`${mod.key}Desc`)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Dashboard({ user }: { user: SessionUser }) {
  const t = useTranslations("Account");
  const tExtra = useTranslations("SecondaryPages.accountExtra");
  const locale = useLocale();

  const me = useQuery({
    queryKey: ["me"],
    queryFn: () => api<{ user: SessionUser; stats: Stats }>("/me"),
  });
  const results = useQuery({
    queryKey: ["lab-results"],
    queryFn: () => api<{ results: LabResult[] }>("/lab/results"),
  });
  const quizResults = useQuery({
    queryKey: ["quiz-history"],
    queryFn: () => api<{ results: QuizResult[] }>("/quiz/results"),
  });

  const stats = me.data?.stats;
  const totalXp = (stats?.reactions ?? 0) * 25 + (stats?.completed ?? 0) * 60 + (stats?.quizzes ?? 0) * 40;
  const level = Math.floor(totalXp / 250) + 1;
  const xpInLevel = totalXp % 250;
  const xpPercent = Math.round((xpInLevel / 250) * 100);
  const statItems = [
    { label: t("stats.reactions"), value: stats?.reactions ?? 0, icon: AtomIcon, tone: "blue" },
    { label: t("stats.attempts"), value: stats?.attempts ?? 0, icon: FlaskConicalIcon, tone: "lime" },
    { label: t("stats.completed"), value: stats?.completed ?? 0, icon: CheckCircle2Icon, tone: "teal" },
    { label: t("stats.avgScore"), value: stats?.avgScore ?? "—", icon: TrophyIcon, tone: "orange" },
    { label: t("stats.quizzes"), value: stats?.quizzes ?? 0, icon: GraduationCapIcon, tone: "violet" },
    { label: t("stats.quizAvg"), value: stats?.quizAvg == null ? "—" : `${stats.quizAvg}%`, icon: SparklesIcon, tone: "pink" },
  ] as const;
  const dateFmt = new Intl.DateTimeFormat(locale === "uz" ? "uz-UZ" : locale, { dateStyle: "medium" });
  const dateTimeFmt = new Intl.DateTimeFormat(locale === "uz" ? "uz-UZ" : locale, { dateStyle: "short", timeStyle: "short" });

  return (
    <div className="space-y-6">
      <section className="dark hero-glow relative overflow-hidden rounded-[20px] p-6 text-white sm:p-8">
        <IconBadge icon={FlaskConicalIcon} className="absolute right-8 top-8 !hidden !size-24 sm:!inline-flex" />
        <IconBadge icon={AtomIcon} tone="blue" className="absolute right-36 top-24 !hidden !size-12 xl:!inline-flex" />

        <div className="relative sm:pr-36">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue-300">{t("title")}</p>
          <h1 className="mt-2 font-heading text-2xl font-extrabold leading-snug text-white sm:text-3xl">{t("hello", { name: user.fullName })}</h1>
          <p className="mt-2 text-[13px] text-slate-300">
            {t(`roles.${user.role}`)} · {user.email} · {t("memberSince")}: {dateFmt.format(new Date(user.createdAt))}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild variant="accentGradient">
              <Link href="/virtual-lab">
                <FlaskConicalIcon className="size-4" aria-hidden="true" /> {t("openLab")}
              </Link>
            </Button>
            <LogoutButton />
          </div>
        </div>

        <div className="relative mt-7 rounded-2xl border border-white/10 bg-white/[0.07] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-300 to-blue-500 text-lg font-black text-slate-900">
                L{level}
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{tExtra("studentLevel")}</p>
                <p className="text-lg font-extrabold">
                  {totalXp} XP <span className="text-xs font-medium text-slate-400">{tExtra("nextLevelHint", { current: xpInLevel })}</span>
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-4 py-2 text-sm font-bold text-slate-900">
              <FlameIcon className="size-4" aria-hidden="true" />
              {tExtra("activeStreak", { days: (stats?.attempts ?? 0) + (stats?.quizzes ?? 0) })}
            </span>
          </div>
          <div
            className="mt-4 h-3 overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-label={tExtra("progress")}
            aria-valuenow={xpPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="h-full rounded-full bg-gradient-to-r from-sky-400 via-blue-300 to-amber-300 transition-all duration-500" style={{ width: `${Math.max(xpPercent, 3)}%` }} />
          </div>
        </div>
      </section>

      {!user.emailVerified ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-[13.5px] text-amber-800 dark:text-amber-200">
            <MailWarningIcon className="size-4 shrink-0" aria-hidden="true" /> {t("emailNotVerified")}
          </p>
          <Button asChild size="sm" variant="outline">
            <Link href="/verify-email">{t("verifyNow")}</Link>
          </Button>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {statItems.map((stat) => (
          <Card key={stat.label} className="group">
            <CardContent className="flex items-center gap-3.5 p-4">
              <IconBadge icon={stat.icon} tone={stat.tone} className="!size-12" />
              <div className="min-w-0">
                <p className="font-heading text-xl font-extrabold tabular-nums">{me.isLoading ? "…" : stat.value}</p>
                <p className="text-[12px] leading-tight text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {user.role === "student" ? <StudentExtras user={user} /> : null}

      <QuickModules title={tExtra("quickModulesTitle")} />

      <ClassroomPortal user={user} stats={stats} />

      <section className={card}>
        <h2 className="text-lg font-semibold">{t("results")}</h2>
        {results.isLoading ? (
          <Loader2Icon className="mt-4 size-5 animate-spin text-muted-foreground" aria-hidden="true" />
        ) : !results.data || results.data.results.length === 0 ? (
          <p className="mt-3 text-[13.5px] text-muted-foreground">{t("noResults")}</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-[13.5px]">
              <thead className="text-[12px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="py-2 pr-3 font-semibold">{t("experiment")}</th>
                  <th className="py-2 pr-3 font-semibold">{t("score")}</th>
                  <th className="py-2 pr-3 font-semibold">{t("steps")}</th>
                  <th className="py-2 pr-3 font-semibold">{t("mistakes")}</th>
                  <th className="py-2 font-semibold" />
                </tr>
              </thead>
              <tbody>
                {results.data.results.map((r) => (
                  <tr key={r.id} className="border-t border-border/60">
                    <td className="py-2.5 pr-3">
                      <p className="font-medium">{r.scenario}</p>
                      <p className="text-[12px] text-muted-foreground">
                        {t(`modes.${r.mode}`)} · {dateTimeFmt.format(new Date(r.createdAt))}
                      </p>
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums">{r.score ?? "—"}</td>
                    <td className="py-2.5 pr-3 tabular-nums">
                      {r.stepsDone}/{r.stepsTotal}
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums">{r.mistakes}</td>
                    <td className="py-2.5">
                      <Badge variant={r.success ? "default" : "outline"}>{r.success ? t("success") : t("notFinished")}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{t("quizResults")}</h2>
          <Button asChild size="sm" variant="outline">
            <Link href="/quizzes">
              <GraduationCapIcon className="size-4" aria-hidden="true" /> {t("openQuizzes")}
            </Link>
          </Button>
        </div>
        {quizResults.isLoading ? (
          <Loader2Icon className="mt-4 size-5 animate-spin text-muted-foreground" aria-hidden="true" />
        ) : !quizResults.data || quizResults.data.results.length === 0 ? (
          <p className="mt-3 text-[13.5px] text-muted-foreground">{t("noQuizResults")}</p>
        ) : (
          <ul className="mt-4 divide-y divide-border/60">
            {quizResults.data.results.slice(0, 10).map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 py-2.5 text-[13.5px]">
                <span>
                  <span className="block font-medium">{quizById(r.quizId)?.title ?? r.quizId}</span>
                  <span className="text-[12px] text-muted-foreground">{dateTimeFmt.format(new Date(r.createdAt))}</span>
                </span>
                <span className="flex items-center gap-3 tabular-nums">
                  <span className="text-muted-foreground">
                    {r.correct}/{r.total}
                  </span>
                  <Badge variant={r.score >= 80 ? "default" : "outline"}>{r.score}%</Badge>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <ProfileForm user={user} />
        <PasswordForm />
      </div>

      <DeleteAccount />
    </div>
  );
}

function LogoutButton() {
  const t = useTranslations("Account");
  const router = useRouter();
  const setSession = useSetSession();
  const qc = useQueryClient();
  const [busy, setBusy] = React.useState(false);
  return (
    <Button
      variant="outline"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          await api("/auth/logout", { method: "POST" });
        } finally {
          setSession(null);
          qc.removeQueries({ queryKey: ["me"] });
          qc.removeQueries({ queryKey: ["lab-results"] });
          toast.success(t("loggedOut"));
          router.replace("/");
        }
      }}
    >
      <LogOutIcon className="size-4" aria-hidden="true" /> {t("logout")}
    </Button>
  );
}

function errorText(tAuth: (k: string) => string, error: unknown) {
  const code = error instanceof ApiError ? error.code : "server_error";
  const known = ["invalid_credentials", "rate_limited", "network", "unauthorized"];
  return tAuth(`errors.${known.includes(code) ? code : "server_error"}`);
}

function ProfileForm({ user }: { user: SessionUser }) {
  const t = useTranslations("Account");
  const tAuth = useTranslations("Auth") as unknown as (k: string) => string;
  const setSession = useSetSession();
  const router = useRouter();
  const [fullName, setFullName] = React.useState(user.fullName);
  const [lang, setLang] = React.useState<Locale>((routing.locales as readonly string[]).includes(user.locale) ? (user.locale as Locale) : "uz");
  const [busy, setBusy] = React.useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (fullName.trim().length < 2) return;
    setBusy(true);
    try {
      const res = await api<{ user: SessionUser }>("/me", { method: "PATCH", body: { fullName, locale: lang } });
      setSession(res.user);
      toast.success(t("saved"));
      router.replace("/account", { locale: lang });
    } catch (error) {
      toast.error(errorText(tAuth, error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className={cn(card, "space-y-4")}>
      <h2 className="text-lg font-semibold">{t("profile")}</h2>
      <div className="space-y-1.5">
        <Label htmlFor="acc-name">{tAuth("fullName")}</Label>
        <Input id="acc-name" value={fullName} onChange={(e) => setFullName(e.target.value)} minLength={2} maxLength={120} required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="acc-lang">{t("language")}</Label>
        <select
          id="acc-lang"
          value={lang}
          onChange={(e) => setLang(e.target.value as Locale)}
          className="h-10 w-full rounded-xl border border-input bg-background px-3 text-[14px]"
        >
          {routing.locales.map((l) => (
            <option key={l} value={l}>
              {localeNames[l]}
            </option>
          ))}
        </select>
      </div>
      <Button type="submit" disabled={busy}>
        {busy ? <Loader2Icon className="size-4 animate-spin" aria-hidden="true" /> : null} {t("save")}
      </Button>
    </form>
  );
}

function PasswordForm() {
  const t = useTranslations("Account");
  const tAuth = useTranslations("Auth") as unknown as (k: string) => string;
  const [current, setCurrent] = React.useState("");
  const [next, setNext] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (next.length < 8) {
      toast.error(tAuth("validation.password"));
      return;
    }
    setBusy(true);
    try {
      await api("/me", { method: "PATCH", body: { currentPassword: current, newPassword: next } });
      toast.success(t("passwordChanged"));
      setCurrent("");
      setNext("");
    } catch (error) {
      toast.error(errorText(tAuth, error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className={cn(card, "space-y-4")}>
      <h2 className="text-lg font-semibold">{t("password")}</h2>
      <div className="space-y-1.5">
        <Label htmlFor="acc-cur">{t("currentPassword")}</Label>
        <Input id="acc-cur" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="acc-new">{t("newPassword")}</Label>
        <Input id="acc-new" type="password" autoComplete="new-password" minLength={8} value={next} onChange={(e) => setNext(e.target.value)} required />
      </div>
      <Button type="submit" variant="outline" disabled={busy}>
        {busy ? <Loader2Icon className="size-4 animate-spin" aria-hidden="true" /> : null} {t("changePassword")}
      </Button>
    </form>
  );
}

function AdminPanel() {
  const t = useTranslations("Account");
  const locale = useLocale();
  const q = useQuery({ queryKey: ["admin"], queryFn: () => api<AdminOverview>("/admin/overview") });
  const fmt = new Intl.DateTimeFormat(locale === "uz" ? "uz-UZ" : locale, { dateStyle: "short", timeStyle: "short" });
  const c = q.data?.counts;

  return (
    <section className={card}>
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <ShieldIcon className="size-5 text-primary" aria-hidden="true" /> {t("admin")}
      </h2>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {(
          [
            ["users", c?.users],
            ["teachers", c?.teachers],
            ["messages", c?.messages],
            ["subscribers", c?.subscribers],
            ["labAttempts", c?.labAttempts],
          ] as const
        ).map(([k, v]) => (
          <div key={k} className="rounded-xl border border-border/60 p-3">
            <p className="text-xl font-bold tabular-nums">{v ?? "…"}</p>
            <p className="text-[12px] text-muted-foreground">{t(k)}</p>
          </div>
        ))}
      </div>
      <h3 className="mt-6 font-semibold">{t("messages")}</h3>
      {q.data && q.data.messages.length === 0 ? <p className="mt-2 text-[13.5px] text-muted-foreground">{t("noMessages")}</p> : null}
      <ul className="mt-2 space-y-2">
        {q.data?.messages.map((m) => (
          <li key={m.id} className="rounded-xl border border-border/60 p-3 text-[13.5px]">
            <p className="font-semibold">
              {m.name} · <a className="text-primary underline-offset-4 hover:underline" href={`mailto:${m.email}`}>{m.email}</a>{" "}
              <span className="font-normal text-muted-foreground">· {m.role} · {fmt.format(new Date(m.createdAt))}</span>
            </p>
            <p className="mt-1 whitespace-pre-wrap text-muted-foreground">{m.message}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function DeleteAccount() {
  const t = useTranslations("Account");
  const tAuth = useTranslations("Auth") as unknown as (k: string) => string;
  const setSession = useSetSession();
  const qc = useQueryClient();
  const router = useRouter();
  const [password, setPassword] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!password || !window.confirm(t("dangerHint"))) return;
    setBusy(true);
    try {
      await api("/me", { method: "DELETE", body: { password } });
      setSession(null);
      qc.removeQueries({ queryKey: ["me"] });
      toast.success(t("deleted"));
      router.replace("/");
    } catch (error) {
      toast.error(errorText(tAuth, error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className={cn(card, "space-y-3 border-destructive/30")}>
      <h2 className="text-lg font-semibold text-destructive">{t("danger")}</h2>
      <p className="text-[13.5px] text-muted-foreground">{t("dangerHint")}</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="sm:max-w-xs" aria-label={t("currentPassword")} />
        <Button type="submit" variant="destructive" disabled={busy || !password}>
          <Trash2Icon className="size-4" aria-hidden="true" /> {t("deleteAccount")}
        </Button>
      </div>
    </form>
  );
}
