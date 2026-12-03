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
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, ApiError, useSession, useSetSession, type SessionUser } from "@/lib/api/client";
import { routing, localeNames, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { quizById } from "@/data/quizzes";
import { ClassroomPortal } from "./classroom-portal";
import { DashboardSubnav } from "./dashboard-subnav";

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

const card = "rounded-2xl border border-border/70 bg-card p-5 shadow-card sm:p-6";

export function AccountDashboard() {
  const t = useTranslations("Account");
  const { data: user, isLoading } = useSession();

  if (isLoading) {
    return (
      <div className="container-page flex min-h-[50vh] items-center justify-center gap-2 text-muted-foreground">
        <Loader2Icon className="size-5 animate-spin" aria-hidden="true" /> {t("loading")}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container-page flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
        <UserRoundIcon className="size-10 text-primary" aria-hidden="true" />
        <p className="text-muted-foreground">{t("needLogin")}</p>
        <Button asChild variant="accentGradient">
          <Link href="/login?next=/account">{t("title")} →</Link>
        </Button>
      </div>
    );
  }

  return <Dashboard user={user} />;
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
  const quickModules = [
    { href: "/ai-tutor", label: tExtra("mAiTitle"), desc: tExtra("mAiDesc"), icon: BotIcon, accent: "text-violet-600 bg-violet-500/10" },
    { href: "/virtual-lab", label: tExtra("mLabTitle"), desc: tExtra("mLabDesc"), icon: FlaskConicalIcon, accent: "text-cyan-600 bg-cyan-500/10" },
    { href: "/molecules", label: tExtra("mMolTitle"), desc: tExtra("mMolDesc"), icon: ShapesIcon, accent: "text-blue-600 bg-blue-500/10" },
    { href: "/periodic-table", label: tExtra("mPerTitle"), desc: tExtra("mPerDesc"), icon: AtomIcon, accent: "text-indigo-600 bg-indigo-500/10" },
    { href: "/library", label: tExtra("mLibTitle"), desc: tExtra("mLibDesc"), icon: CalculatorIcon, accent: "text-emerald-600 bg-emerald-500/10" },
    { href: "/leaderboard", label: tExtra("mQuizTitle"), desc: tExtra("mQuizDesc"), icon: GraduationCapIcon, accent: "text-amber-600 bg-amber-500/10" },
  ];
  const statItems = [
    { label: t("stats.reactions"), value: stats?.reactions ?? 0, icon: AtomIcon },
    { label: t("stats.attempts"), value: stats?.attempts ?? 0, icon: FlaskConicalIcon },
    { label: t("stats.completed"), value: stats?.completed ?? 0, icon: CheckCircle2Icon },
    { label: t("stats.avgScore"), value: stats?.avgScore ?? "—", icon: TrophyIcon },
    { label: t("stats.quizzes"), value: stats?.quizzes ?? 0, icon: GraduationCapIcon },
    { label: t("stats.quizAvg"), value: stats?.quizAvg == null ? "—" : `${stats.quizAvg}%`, icon: TrophyIcon },
  ];
  const dateFmt = new Intl.DateTimeFormat(locale === "uz" ? "uz-UZ" : locale, { dateStyle: "medium" });
  const dateTimeFmt = new Intl.DateTimeFormat(locale === "uz" ? "uz-UZ" : locale, { dateStyle: "short", timeStyle: "short" });

  return (
    <div className="container-page space-y-6 py-10 sm:py-14">
      <DashboardSubnav />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">{t("title")}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{t("hello", { name: user.fullName })}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
            <Badge variant="outline">{t(`roles.${user.role}`)}</Badge>
            <span>{user.email}</span>
            <span>· {t("memberSince")}: {dateFmt.format(new Date(user.createdAt))}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="accentGradient">
            <Link href="/virtual-lab">
              <FlaskConicalIcon className="size-4" aria-hidden="true" /> {t("openLab")}
            </Link>
          </Button>
          <LogoutButton />
        </div>
      </div>

      {!user.emailVerified ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-[13.5px] text-amber-800">
            <MailWarningIcon className="size-4 shrink-0" aria-hidden="true" /> {t("emailNotVerified")}
          </p>
          <Button asChild size="sm" variant="outline">
            <Link href="/verify-email">{t("verifyNow")}</Link>
          </Button>
        </div>
      ) : null}

      {/* Gamification XP / Level / Streak Banner */}
      <div className="grid gap-4 rounded-3xl border border-primary/20 bg-gradient-to-r from-primary/10 via-card to-violet-500/10 p-5 shadow-card sm:grid-cols-3 sm:items-center">
        <div className="flex items-center gap-3.5">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary text-lg font-black text-primary-foreground shadow-sm">
            L{level}
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{tExtra("studentLevel")}</p>
            <p className="text-lg font-extrabold text-foreground">
              {totalXp} XP <span className="text-xs font-medium text-muted-foreground">{tExtra("nextLevelHint", { current: xpInLevel })}</span>
            </p>
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-muted-foreground">
            <span>{tExtra("progress")}</span>
            <span>{xpPercent}%</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-gradient-to-r from-blue-600 via-cyan-500 to-violet-600 transition-all duration-500" style={{ width: `${xpPercent}%` }} />
          </div>
        </div>
        <div className="flex items-center gap-3 sm:justify-end">
          <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm font-bold text-amber-700 dark:text-amber-300">
            <FlameIcon className="size-4" aria-hidden="true" />
            <span>{tExtra("activeStreak", { days: (stats?.attempts ?? 0) + (stats?.quizzes ?? 0) })}</span>
          </div>
        </div>
      </div>

      {/* Quick Navigation to All KIMYO-LAB Modules */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <SparklesIcon className="size-4 text-primary" aria-hidden="true" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">{tExtra("quickModulesTitle")}</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {quickModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className="group flex items-center gap-3.5 rounded-2xl border border-border/70 bg-card p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40"
              >
                <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", mod.accent)}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-foreground group-hover:text-primary">{mod.label}</p>
                  <p className="truncate text-xs text-muted-foreground">{mod.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {statItems.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className={cn(card, "p-4 sm:p-5")}>
              <Icon className="size-5 text-primary" aria-hidden="true" />
              <p className="mt-3 text-2xl font-bold tabular-nums">{me.isLoading ? "…" : s.value}</p>
              <p className="text-[12.5px] text-muted-foreground">{s.label}</p>
            </div>
          );
        })}
      </div>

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

      {user.role === "admin" ? <AdminPanel /> : null}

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
