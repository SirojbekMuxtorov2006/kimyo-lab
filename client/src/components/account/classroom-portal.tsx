"use client";

import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AwardIcon,
  BookOpenCheckIcon,
  CopyIcon,
  DownloadIcon,
  FlameIcon,
  PlusCircleIcon,
  SchoolIcon,
  SparklesIcon,
  UsersIcon,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { api, type SessionUser } from "@/lib/api/client";
import { toast } from "sonner";
import { CATALOG } from "@/lib/science/catalog";

interface TeacherClass {
  id: string;
  name: string;
  grade: string;
  joinCode: string;
  createdAt: string;
  studentCount: number;
  students: {
    id: string;
    fullName: string;
    joinedAt: string;
    labsCompleted: number;
    quizAvg: number | null;
  }[];
  assignments: {
    id: string;
    title: string;
    type: string;
    refId: string;
    dueAt: string | null;
    createdAt: string;
    done: { studentId: string; fullName: string; score: number | null }[];
  }[];
}

interface StudentClassData {
  classes: {
    id: string;
    name: string;
    grade: string;
    joinCode: string;
    teacherName: string;
    joinedAt: string;
  }[];
  assignments: {
    id: string;
    title: string;
    type: string;
    refId: string;
    dueAt: string | null;
    createdAt: string;
    className: string;
    href: string;
    done: { score: number | null } | null;
  }[];
}

export function ClassroomPortal({
  user,
  stats,
}: {
  user: SessionUser;
  stats?: {
    reactions: number;
    attempts: number;
    completed: number;
    avgScore: number | null;
    quizzes?: number;
    quizAvg?: number | null;
  };
}) {
  const qc = useQueryClient();

  // Verified XP Calculation from actual database activity
  const totalXp =
    (stats?.reactions ?? 0) * 15 +
    (stats?.completed ?? 0) * 40 +
    (stats?.quizzes ?? 0) * 30;

  const levelInfo =
    totalXp >= 500
      ? { level: 4, title: "Akademik Kimyogar", nextXp: 1000 }
      : totalXp >= 200
      ? { level: 3, title: "Katta Kimyogar", nextXp: 500 }
      : totalXp >= 60
      ? { level: 2, title: "Tajribali Laborant", nextXp: 200 }
      : { level: 1, title: "Yosh Tadqiqotchi", nextXp: 60 };

  const progressPct = Math.min(100, Math.round((totalXp / levelInfo.nextXp) * 100));

  // Teacher state
  const [className, setClassName] = React.useState("");
  const [classGrade, setClassGrade] = React.useState("9-sinf");
  const [assignClassId, setAssignClassId] = React.useState("");
  const [assignTitle, setAssignTitle] = React.useState("");
  const [assignRef, setAssignRef] = React.useState(CATALOG[0].ref);
  const [assignType, setAssignType] = React.useState<"experiment" | "quiz" | "dtm">("experiment");
  const [busy, setBusy] = React.useState(false);

  // Student join code
  const [joinCode, setJoinCode] = React.useState("");

  const isTeacher = user.role === "teacher" || user.role === "tutor" || user.role === "admin";

  const classesQuery = useQuery({
    queryKey: ["classes", user.id],
    queryFn: () =>
      api<{ classes: TeacherClass[]; assignments?: StudentClassData["assignments"] }>("/classes"),
  });

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!className.trim() || busy) return;
    setBusy(true);
    try {
      const res = await api<{ joinCode: string; name: string }>("/classes", {
        body: { action: "create_class", name: className.trim(), grade: classGrade },
      });
      toast.success(`Sinf yaratildi! Qo‘shilish kodi: ${res.joinCode}`);
      setClassName("");
      await qc.invalidateQueries({ queryKey: ["classes", user.id] });
    } catch {
      toast.error("Sinf yaratishda xatolik yuz berdi");
    } finally {
      setBusy(false);
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetClass = assignClassId || classesQuery.data?.classes?.[0]?.id;
    const title = assignTitle.trim() || (assignType === "experiment" ? CATALOG.find((c) => c.ref === assignRef)!.title : "");
    if (!targetClass || !title || busy) return;
    setBusy(true);
    try {
      await api("/classes", {
        body: {
          action: "create_assignment",
          classId: targetClass,
          title,
          type: assignType,
          refId: assignType === "experiment" ? assignRef : "/quizzes",
        },
      });
      toast.success("Topshiriq sinfga yuborildi!");
      setAssignTitle("");
      await qc.invalidateQueries({ queryKey: ["classes", user.id] });
    } catch {
      toast.error("Topshiriq yaratishda xatolik");
    } finally {
      setBusy(false);
    }
  };

  const handleJoinClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim() || busy) return;
    setBusy(true);
    try {
      const res = await api<{ joined: { name: string } }>("/classes", {
        body: { action: "join_class", joinCode: joinCode.trim().toUpperCase() },
      });
      toast.success(`"${res.joined.name}" sinfiga muvaffaqiyatli qo‘shildingiz!`);
      setJoinCode("");
      await qc.invalidateQueries({ queryKey: ["classes", user.id] });
    } catch {
      toast.error("Sinf kodi topilmadi. O‘qituvchingiz bergan KIM-XXXXXX kodini tekshiring.");
    } finally {
      setBusy(false);
    }
  };

  const exportClassCsv = (cls: TeacherClass) => {
    // a leading =, +, - or @ would run as a formula when the file is opened in Excel
    const cell = (v: string | number) => {
      const text = String(v);
      return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
    };
    const header = ["F.I.Sh", "Bajarilgan lablar", "Test o‘rtacha (%)", ...cls.assignments.map((x) => x.title)];
    const rows = cls.students.map((s) => [
      s.fullName,
      s.labsCompleted,
      s.quizAvg ?? "",
      ...cls.assignments.map((x) => {
        const result = x.done.find((d) => d.studentId === s.id);
        return result ? (result.score ?? "bajardi") : "";
      }),
    ]);
    const csv = [header, ...rows].map((r) => r.map(cell).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${cls.name.replace(/\s+/g, "_")}_natijalar.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Gamification, XP, Badges & Certificate Card */}
      {!isTeacher ? (
        <section className="rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/10 via-card to-blue-500/10 p-5 sm:p-6 shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge variant="accentGradient">
                  {levelInfo.level}-Daraja · {levelInfo.title}
                </Badge>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-500">
                  <FlameIcon className="size-4" /> Faol Reyting
                </span>
              </div>
              <h2 className="font-display text-xl font-bold text-foreground">
                Haqiqiy Faollik Ballari: <span className="font-mono text-primary">{totalXp} XP</span>
              </h2>
              <p className="text-xs text-muted-foreground">
                Keyingi darajagacha: {Math.max(0, levelInfo.nextXp - totalXp)} XP (Har bir lab reaksiyasi +15 XP, tugallangan tajriba +40 XP, test +30 XP)
              </p>
            </div>
  
            <div className="flex flex-wrap gap-2">
              <Badge variant={(stats?.reactions ?? 0) > 0 ? "success" : "outline"}>
                🧪 Ilk Reaksiya
              </Badge>
              <Badge variant={(stats?.completed ?? 0) >= 3 ? "success" : "outline"}>
                🏅 Xavfsiz Laborant
              </Badge>
              <Badge variant={(stats?.quizzes ?? 0) >= 2 ? "success" : "outline"}>
                🎓 DTM Bilimdoni
              </Badge>
            </div>
          </div>
  
          {/* Progress bar */}
          <div className="mt-4 h-3 w-full rounded-full bg-muted/80 overflow-hidden p-0.5 border border-border/50">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-blue-600 to-blue-500 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </section>
      ) : null}

      {/* TEACHER CLASSROOM MANAGEMENT */}
      {isTeacher ? (
        <section className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6 shadow-card space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                <SchoolIcon className="size-5 text-primary" />
                O‘qituvchi Sinfxonasi va Topshiriqlar Boshqaruvi
              </h2>
              <p className="text-xs text-muted-foreground">
                Sinf yarating, o‘quvchilarga sinf kodini bering va ularning laboratoriya hamda test natijalarini kuzating
              </p>
            </div>
          </div>

          {/* Create Class + Create Assignment forms */}
          <div className="grid gap-4 lg:grid-cols-2">
            <form onSubmit={handleCreateClass} className="rounded-xl border border-border/70 bg-muted/20 p-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                <PlusCircleIcon className="size-4" /> Yangi Sinf Yaratish
              </h3>
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="Masalan: 9-A Kimyo Guruhi"
                  className="h-10 text-xs sm:text-sm"
                />
                <select
                  value={classGrade}
                  onChange={(e) => setClassGrade(e.target.value)}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-xs font-semibold"
                >
                  {["7-sinf", "8-sinf", "9-sinf", "10-sinf", "11-sinf", "Abituriyent"].map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                <Button type="submit" variant="accentGradient" className="h-10 rounded-xl shrink-0" disabled={busy}>
                  Yaratish
                </Button>
              </div>
            </form>

            <form onSubmit={handleCreateAssignment} className="rounded-xl border border-border/70 bg-muted/20 p-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                <BookOpenCheckIcon className="size-4" /> Sinfga Uyga Vazifa Berish
              </h3>
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={assignClassId}
                  onChange={(e) => setAssignClassId(e.target.value)}
                  className="h-10 rounded-xl border border-border bg-background px-2.5 text-xs font-semibold"
                >
                  {(classesQuery.data?.classes ?? []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.joinCode})
                    </option>
                  ))}
                </select>
                {assignType === "experiment" ? (
                  <select
                    value={assignRef}
                    onChange={(e) => setAssignRef(e.target.value)}
                    aria-label="Tajriba"
                    className="h-10 min-w-0 rounded-xl border border-border bg-background px-2.5 text-xs font-semibold"
                  >
                    {(["Fizika", "Kimyo", "Biologiya"] as const).map((subject) => (
                      <optgroup key={subject} label={subject}>
                        {CATALOG.filter((c) => c.subject === subject).map((c) => (
                          <option key={c.ref} value={c.ref}>
                            {c.title}{c.ref.startsWith("chemistry:") ? " (erkin laboratoriya)" : ""}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                ) : null}
                <Input
                  value={assignTitle}
                  onChange={(e) => setAssignTitle(e.target.value)}
                  placeholder="Vazifa nomi (masalan: Neytrallanish lab ishi)"
                  className="h-10 text-xs sm:text-sm"
                />
                <select
                  value={assignType}
                  onChange={(e) => setAssignType(e.target.value as "experiment" | "quiz" | "dtm")}
                  className="h-10 rounded-xl border border-border bg-background px-2.5 text-xs"
                >
                  <option value="experiment">Virtual Lab</option>
                  <option value="quiz">Mavzuli Test</option>
                  <option value="dtm">DTM Simulyatsiya</option>
                </select>
                <Button type="submit" variant="outline" className="h-10 rounded-xl shrink-0" disabled={busy}>
                  Yuborish
                </Button>
              </div>
            </form>
          </div>

          {/* Teacher Classes List */}
          <div className="space-y-4">
            {(classesQuery.data?.classes ?? []).length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Hali sinf yaratilmagan. Yuqoridagi forma orqali birinchi sinfingizni yarating.
              </p>
            ) : (
              (classesQuery.data?.classes ?? []).map((cls) => (
                <div key={cls.id} className="rounded-xl border border-border/80 bg-background p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-bold text-base text-foreground">{cls.name}</span>
                      <Badge variant="outline">{cls.grade}</Badge>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(cls.joinCode);
                          toast.success(`Sinf kodi nusxalandi: ${cls.joinCode}`);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1 font-mono text-xs font-bold text-primary hover:bg-primary/20"
                      >
                        Kod: {cls.joinCode} <CopyIcon className="size-3" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <UsersIcon className="size-3.5" /> {cls.studentCount} o‘quvchi
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => exportClassCsv(cls)}
                        className="h-8 text-xs gap-1 rounded-lg"
                      >
                        <DownloadIcon className="size-3.5" /> CSV Eksport
                      </Button>
                    </div>
                  </div>

                  {cls.students && cls.students.length > 0 && (
                    <div className="overflow-x-auto pt-2 border-t border-border/50">
                      <table className="w-full text-left text-xs">
                        <thead className="text-muted-foreground uppercase">
                          <tr>
                            <th className="py-1.5 pr-3">O‘quvchi</th>
                            <th className="py-1.5 pr-3">Bajarilgan Lablar</th>
                            <th className="py-1.5">Test O‘rtacha</th>
                          </tr>
                        </thead>
                        <tbody>
                          {cls.students.map((st) => (
                            <tr key={st.id} className="border-t border-border/40">
                              <td className="py-1.5 pr-3 font-semibold">{st.fullName}</td>
                              <td className="py-1.5 pr-3 font-mono">{st.labsCompleted} ta</td>
                              <td className="py-1.5 font-mono">{st.quizAvg != null ? `${st.quizAvg}%` : "—"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {cls.assignments.length > 0 && (
                    <ul className="space-y-1.5 border-t border-border/50 pt-2 text-xs">
                      {cls.assignments.map((a) => (
                        <li key={a.id}>
                          <span className="font-bold text-foreground">{a.title}</span>{" "}
                          {a.type === "experiment" ? (
                            <span className="text-muted-foreground">
                              — {a.done.length}/{cls.studentCount} bajardi
                              {a.done.length > 0 && `: ${a.done.map((d) => (d.score == null ? d.fullName : `${d.fullName} (${d.score}%)`)).join(", ")}`}
                            </span>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      ) : (
        /* STUDENT CLASSROOM & ASSIGNMENTS PANEL */
        <section className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6 shadow-card space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                <SchoolIcon className="size-5 text-primary" />
                Mening Sinfim va O‘qituvchi Topshiriqlari
              </h2>
              <p className="text-xs text-muted-foreground">
                O‘qituvchingiz bergan kodni (KIM- bilan boshlanadi) kiritib sinfga qo‘shiling
              </p>
            </div>

            <form onSubmit={handleJoinClass} className="flex gap-2">
              <Input
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                placeholder="Sinf kodi (KIM-XXXXXX)"
                className="h-10 w-44 font-mono uppercase text-xs"
              />
              <Button type="submit" variant="accentGradient" className="h-10 rounded-xl text-xs" disabled={busy}>
                Qo‘shilish
              </Button>
            </form>
          </div>

          {(classesQuery.data?.assignments ?? []).length > 0 && (
            <div className="space-y-2 pt-2 border-t border-border/50">
              <h3 className="text-xs font-bold uppercase tracking-wider text-primary">
                Berilgan Uyga Vazifalar:
              </h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {(classesQuery.data?.assignments ?? []).map((a) => (
                  <div key={a.id} className="rounded-xl border border-border/70 bg-muted/30 p-3.5 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <Badge variant="outline" className="text-[10px] mb-1">
                        {a.className} · {a.type}
                      </Badge>
                      <p className="font-bold text-foreground">{a.title}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {a.done ? (
                        <Badge variant="success">Bajarildi{a.done.score == null ? "" : ` · ${a.done.score}%`}</Badge>
                      ) : null}
                      <Button asChild size="sm" variant="outline" className="rounded-lg h-8 text-xs">
                        <Link href={a.href}>{a.done ? "Qayta" : "Bajarish →"}</Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
