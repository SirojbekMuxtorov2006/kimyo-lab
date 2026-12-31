"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  BookOpenCheckIcon,
  ClipboardListIcon,
  FlaskConicalIcon,
  GraduationCapIcon,
  MailIcon,
  SchoolIcon,
  TrophyIcon,
  UserPlusIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, type SessionUser } from "@/lib/api/client";
import { cn } from "@/lib/utils";

const TEXT = {
  uz: {
    hello: "Assalomu alaykum",
    parent: "Ota-ona kabineti", teacher: "O‘qituvchi kabineti", admin: "Admin paneli",
    children: "Farzandlar", done: "Bajarilgan tajribalar", score: "O‘rtacha ball", quizzes: "Testlar", quizAvg: "Test natijasi",
    week: "So‘nggi 7 kun", link: "Farzandni ulash", linkHint: "Farzandingiz o‘z kabinetidagi “Ota-ona uchun kod”ni yaratib, sizga beradi.",
    code: "Kod", add: "Ulash", badCode: "Kod noto‘g‘ri yoki muddati o‘tgan", linked: "Farzand ulandi", noChildren: "Hali farzand ulanmagan.",
    remove: "Uzish", confirmRemove: "Bog‘lanishni uzasizmi?", classesN: "Sinflar", students: "O‘quvchilar", assignments: "Topshiriqlar",
    completion: "Bajarilish", progress: "Sinflar bo‘yicha natija", noClasses: "Hali sinf yo‘q. Quyida birinchi sinfingizni yarating.",
    users: "Foydalanuvchilar", teachers: "O‘qituvchilar", parents: "Ota-onalar", pupils: "O‘quvchilar", attempts: "Tajriba urinishlari",
    messages: "Xabarlar", signups: "Ro‘yxatdan o‘tishlar (7 kun)", latest: "Yangi foydalanuvchilar", subscribers: "Obunachilar",
    parentCode: "Ota-ona uchun kod", parentCodeHint: "Kodni faqat ota-onangizga bering. U 24 soat va bir marta ishlaydi; ulangan kishi natijalaringizni ko‘radi.",
    makeCode: "Kod yaratish", myParents: "Ulangan ota-onalar", activity: "Faolligingiz",
    chooseRole: "Siz o‘quvchi emasmisiz?", chooseHint: "Telegram orqali kirdingiz. Rolingizni bir marta o‘zgartirishingiz mumkin.",
    imParent: "Men ota-onaman", imTeacher: "Men o‘qituvchiman", error: "Xatolik yuz berdi",
  },
  ru: {
    hello: "Здравствуйте",
    parent: "Кабинет родителя", teacher: "Кабинет учителя", admin: "Панель администратора",
    children: "Дети", done: "Выполнено опытов", score: "Средний балл", quizzes: "Тесты", quizAvg: "Результат тестов",
    week: "Последние 7 дней", link: "Подключить ребёнка", linkHint: "Ребёнок создаёт в своём кабинете «Код для родителя» и передаёт вам.",
    code: "Код", add: "Подключить", badCode: "Код неверный или просрочен", linked: "Ребёнок подключён", noChildren: "Дети пока не подключены.",
    remove: "Отключить", confirmRemove: "Отключить связь?", classesN: "Классы", students: "Ученики", assignments: "Задания",
    completion: "Выполнение", progress: "Результаты по классам", noClasses: "Классов пока нет. Создайте первый ниже.",
    users: "Пользователи", teachers: "Учителя", parents: "Родители", pupils: "Ученики", attempts: "Попытки опытов",
    messages: "Сообщения", signups: "Регистрации (7 дней)", latest: "Новые пользователи", subscribers: "Подписчики",
    parentCode: "Код для родителя", parentCodeHint: "Передайте код только родителю. Он действует 24 часа и один раз; подключившийся увидит ваши результаты.",
    makeCode: "Создать код", myParents: "Подключённые родители", activity: "Ваша активность",
    chooseRole: "Вы не ученик?", chooseHint: "Вы вошли через Telegram. Роль можно изменить один раз.",
    imParent: "Я родитель", imTeacher: "Я учитель", error: "Произошла ошибка",
  },
  en: {
    hello: "Hello",
    parent: "Parent dashboard", teacher: "Teacher dashboard", admin: "Admin panel",
    children: "Children", done: "Experiments done", score: "Average score", quizzes: "Quizzes", quizAvg: "Quiz result",
    week: "Last 7 days", link: "Connect a child", linkHint: "Your child creates a “Code for a parent” in their dashboard and gives it to you.",
    code: "Code", add: "Connect", badCode: "The code is wrong or expired", linked: "Child connected", noChildren: "No child connected yet.",
    remove: "Disconnect", confirmRemove: "Remove this connection?", classesN: "Classes", students: "Students", assignments: "Assignments",
    completion: "Completion", progress: "Progress by class", noClasses: "No classes yet. Create your first one below.",
    users: "Users", teachers: "Teachers", parents: "Parents", pupils: "Students", attempts: "Experiment attempts",
    messages: "Messages", signups: "Sign-ups (7 days)", latest: "Newest users", subscribers: "Subscribers",
    parentCode: "Code for a parent", parentCodeHint: "Give it only to your parent. It works once, for 24 hours; whoever connects can see your results.",
    makeCode: "Create code", myParents: "Connected parents", activity: "Your activity",
    chooseRole: "Not a student?", chooseHint: "You signed in with Telegram. You can change your role once.",
    imParent: "I am a parent", imTeacher: "I am a teacher", error: "Something went wrong",
  },
};

const useText = () => TEXT[(useLocale() as keyof typeof TEXT)] ?? TEXT.uz;
const box = "rounded-[20px] border border-border bg-card p-5 shadow-card";

const TONES = {
  lime: "from-blue-500 to-green-700",
  blue: "from-sky-500 to-blue-700",
  violet: "from-sky-500 to-sky-700",
  amber: "from-amber-400 to-orange-600",
} as const;

function StatCard({ icon: Icon, label, value, tone }: { icon: LucideIcon; label: string; value: React.ReactNode; tone: keyof typeof TONES }) {
  return (
    <div className={cn("relative overflow-hidden rounded-[20px] bg-gradient-to-br p-5 text-white shadow-lg", TONES[tone])}>
      <Icon className="absolute -right-3 -top-3 size-20 opacity-20" aria-hidden="true" />
      <p className="font-heading text-3xl font-extrabold tabular-nums">{value}</p>
      <p className="mt-1 text-[13px] font-semibold text-white/90">{label}</p>
    </div>
  );
}

function WeekBars({ week, label }: { week: { day: string; count: number }[]; label: string }) {
  const max = Math.max(1, ...week.map((d) => d.count));
  return (
    <figure>
      <figcaption className="text-[12px] font-bold uppercase tracking-wider text-muted-foreground">{label}</figcaption>
      <ol className="mt-3 flex h-28 items-end gap-2">
        {week.map((d) => (
          <li key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${d.day}: ${d.count}`}>
            <span className="text-[11px] font-bold tabular-nums">{d.count || ""}</span>
            <span className={cn("w-full rounded-t-lg", d.count ? "bg-primary" : "bg-muted")} style={{ height: `${Math.max(6, (d.count / max) * 72)}%` }} />
            <span className="text-[10px] text-muted-foreground">{d.day.slice(8)}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

function Hero({ title, name }: { title: string; name: string }) {
  const t = useText();
  return (
    <section className="rounded-[20px] bg-slate-900 p-6 text-white sm:p-8">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue-300">{title}</p>
      <h1 className="mt-2 font-heading text-2xl font-extrabold text-white sm:text-3xl">
        {t.hello}, {name}
      </h1>
    </section>
  );
}

interface Child {
  linkId: string;
  id: string;
  fullName: string;
  grade: string | null;
  completed: number;
  avgScore: number | null;
  quizzes: number;
  quizAvg: number | null;
  week: { day: string; count: number }[];
}

export function ParentDashboard({ user }: { user: SessionUser }) {
  const t = useText();
  const qc = useQueryClient();
  const [code, setCode] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const family = useQuery({ queryKey: ["family", user.id], queryFn: () => api<{ children: Child[] }>("/family") });
  const children = family.data?.children ?? [];
  const refresh = () => qc.invalidateQueries({ queryKey: ["family", user.id] });

  const link = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || busy) return;
    setBusy(true);
    try {
      await api("/family", { body: { action: "link", code: code.trim() } });
      toast.success(t.linked);
      setCode("");
      await refresh();
    } catch {
      toast.error(t.badCode);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (linkId: string) => {
    if (!window.confirm(t.confirmRemove)) return;
    try {
      await api("/family", { body: { action: "unlink", linkId } });
      await refresh();
    } catch {
      toast.error(t.error);
    }
  };

  return (
    <div className="space-y-6">
      <Hero title={t.parent} name={user.fullName} />
      {children.length === 0 && !family.isLoading ? <p className={box}>{t.noChildren}</p> : null}
      {children.map((c) => (
        <section key={c.id} className={box}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold">
              {c.fullName} {c.grade ? <span className="text-sm font-medium text-muted-foreground">· {c.grade}</span> : null}
            </h2>
            <Button size="sm" variant="outline" onClick={() => remove(c.linkId)}>{t.remove}</Button>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
            <StatCard icon={FlaskConicalIcon} label={t.done} value={c.completed} tone="lime" />
            <StatCard icon={TrophyIcon} label={t.score} value={c.avgScore ?? "—"} tone="amber" />
            <StatCard icon={ClipboardListIcon} label={t.quizzes} value={c.quizzes} tone="blue" />
            <StatCard icon={GraduationCapIcon} label={t.quizAvg} value={c.quizAvg == null ? "—" : `${c.quizAvg}%`} tone="violet" />
          </div>
          <div className="mt-5"><WeekBars week={c.week} label={t.week} /></div>
        </section>
      ))}
      <form onSubmit={link} className={box}>
        <h2 className="flex items-center gap-2 font-extrabold"><UserPlusIcon className="size-5 text-primary" aria-hidden="true" />{t.link}</h2>
        <p className="mt-1 text-[13px] text-muted-foreground">{t.linkHint}</p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <Input aria-label={t.code} placeholder="OTA-XXXXXXXX" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={20} />
          <Button type="submit" disabled={busy || !code.trim()}>{t.add}</Button>
        </div>
      </form>
    </div>
  );
}

/** Student side: activity, the code for a parent, and (Telegram only) picking another role. */
export function StudentExtras({ user }: { user: SessionUser }) {
  const t = useText();
  const qc = useQueryClient();
  const [code, setCode] = React.useState("");
  const family = useQuery({
    queryKey: ["family", user.id],
    queryFn: () => api<{ parents: { linkId: string; fullName: string }[]; week: Child["week"]; canChooseRole: boolean }>("/family"),
  });

  const post = async (body: object) => {
    try {
      return await api<{ code?: string }>("/family", { body });
    } catch {
      toast.error(t.error);
      return null;
    }
  };

  if (!family.data) return null;
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className={box}>
        <WeekBars week={family.data.week} label={t.activity} />
      </section>
      <section className={box}>
        <h2 className="font-extrabold">{t.parentCode}</h2>
        <p className="mt-1 text-[13px] text-muted-foreground">{t.parentCodeHint}</p>
        {code ? (
          <p className="mt-3 select-all rounded-2xl border border-dashed border-primary bg-primary/5 p-3 text-center font-mono text-xl font-bold tracking-widest">{code}</p>
        ) : (
          <Button className="mt-3" onClick={async () => setCode((await post({ action: "make_code" }))?.code ?? "")}>{t.makeCode}</Button>
        )}
        {family.data.parents.length ? (
          <ul className="mt-4 space-y-2 text-[13px]">
            <li className="font-bold text-muted-foreground">{t.myParents}</li>
            {family.data.parents.map((p) => (
              <li key={p.linkId} className="flex items-center justify-between gap-2">
                {p.fullName}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    if (window.confirm(t.confirmRemove) && (await post({ action: "unlink", linkId: p.linkId }))) {
                      await qc.invalidateQueries({ queryKey: ["family", user.id] });
                    }
                  }}
                >
                  {t.remove}
                </Button>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
      {family.data.canChooseRole ? (
        <section className={cn(box, "lg:col-span-2")}>
          <h2 className="font-extrabold">{t.chooseRole}</h2>
          <p className="mt-1 text-[13px] text-muted-foreground">{t.chooseHint}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(["parent", "teacher"] as const).map((role) => (
              <Button
                key={role}
                variant="outline"
                onClick={async () => {
                  if (await post({ action: "choose_role", role })) window.location.reload();
                }}
              >
                {role === "parent" ? t.imParent : t.imTeacher}
              </Button>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

interface TeacherClassRow {
  id: string;
  name: string;
  students: { id: string }[];
  assignments: { done: unknown[] }[];
}

export function TeacherDashboard({ user }: { user: SessionUser }) {
  const t = useText();
  // same key and endpoint as ClassroomPortal below, so one request serves both
  const query = useQuery({ queryKey: ["classes", user.id], queryFn: () => api<{ classes: TeacherClassRow[] }>("/classes") });
  const classes = query.data?.classes ?? [];
  const rows = classes.map((c) => {
    const possible = c.students.length * c.assignments.length;
    const done = c.assignments.reduce((n, a) => n + a.done.length, 0);
    return { ...c, possible, done, percent: possible ? Math.round((done / possible) * 100) : 0 };
  });
  const students = new Set(classes.flatMap((c) => c.students.map((s) => s.id))).size;
  const possible = rows.reduce((n, r) => n + r.possible, 0);
  const done = rows.reduce((n, r) => n + r.done, 0);

  return (
    <div className="space-y-6">
      <Hero title={t.teacher} name={user.fullName} />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard icon={SchoolIcon} label={t.classesN} value={classes.length} tone="lime" />
        <StatCard icon={UsersIcon} label={t.students} value={students} tone="blue" />
        <StatCard icon={ClipboardListIcon} label={t.assignments} value={rows.reduce((n, r) => n + r.assignments.length, 0)} tone="violet" />
        <StatCard icon={BookOpenCheckIcon} label={t.completion} value={possible ? `${Math.round((done / possible) * 100)}%` : "—"} tone="amber" />
      </div>
      <section className={box}>
        <h2 className="font-extrabold">{t.progress}</h2>
        {rows.length === 0 ? <p className="mt-3 text-[13px] text-muted-foreground">{t.noClasses}</p> : null}
        <ul className="mt-4 space-y-4">
          {rows.map((r) => (
            <li key={r.id}>
              <p className="flex justify-between gap-3 text-[13.5px] font-semibold">
                <span>{r.name} · {r.students.length} {t.students.toLowerCase()}</span>
                <span className="tabular-nums">{r.done}/{r.possible}</span>
              </p>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${r.percent}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export interface AdminOverview {
  counts: { users: number; students: number; teachers: number; parents: number; messages: number; subscribers: number; labAttempts: number };
  signups: { day: string; count: number }[];
  users: { id: string; fullName: string; role: string; createdAt: string }[];
}

export function AdminDashboard({ user }: { user: SessionUser }) {
  const t = useText();
  const overview = useQuery({ queryKey: ["admin-overview"], queryFn: () => api<AdminOverview>("/admin/overview") });
  const c = overview.data?.counts;
  return (
    <div className="space-y-6">
      <Hero title={t.admin} name={user.fullName} />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard icon={UsersIcon} label={t.users} value={c?.users ?? "…"} tone="lime" />
        <StatCard icon={GraduationCapIcon} label={t.pupils} value={c?.students ?? "…"} tone="blue" />
        <StatCard icon={SchoolIcon} label={t.teachers} value={c?.teachers ?? "…"} tone="violet" />
        <StatCard icon={UserPlusIcon} label={t.parents} value={c?.parents ?? "…"} tone="amber" />
        <StatCard icon={FlaskConicalIcon} label={t.attempts} value={c?.labAttempts ?? "…"} tone="blue" />
        <StatCard icon={MailIcon} label={t.messages} value={c?.messages ?? "…"} tone="violet" />
        <StatCard icon={ClipboardListIcon} label={t.subscribers} value={c?.subscribers ?? "…"} tone="amber" />
      </div>
      {overview.data ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className={box}><WeekBars week={overview.data.signups} label={t.signups} /></section>
          <section className={box}>
            <h2 className="font-extrabold">{t.latest}</h2>
            <ul className="mt-3 divide-y divide-border/60 text-[13.5px]">
              {overview.data.users.slice(0, 6).map((u) => (
                <li key={u.id} className="flex justify-between gap-3 py-2">
                  <span className="truncate font-medium">{u.fullName}</span>
                  <span className="text-muted-foreground">{u.role} · {u.createdAt.slice(0, 10)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : null}
    </div>
  );
}
