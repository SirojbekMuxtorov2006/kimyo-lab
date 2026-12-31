import { randomInt } from "node:crypto";
import { z } from "zod";
import { getCurrentUser } from "@/server/auth";
import { getDb, newId, now } from "@/server/db";
import { fail, handler, ok, parseBody, rateLimit } from "@/server/http";
import { assignable } from "@/lib/science/catalog";

const postSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("create_class"),
    name: z.string().trim().min(2).max(80),
    grade: z.string().trim().min(1).max(30),
  }),
  z.object({
    action: z.literal("join_class"),
    joinCode: z.string().trim().min(4).max(20),
  }),
  z.object({
    action: z.literal("create_assignment"),
    classId: z.string().trim().min(1),
    title: z.string().trim().min(2).max(120),
    type: z.enum(["experiment", "quiz", "course", "dtm"]),
    refId: z.string().trim().min(1).max(80),
    dueAt: z.iso.date().optional(),
  }),
]);

const canTeach = (role: string) => role === "teacher" || role === "tutor" || role === "admin";

function generateJoinCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "KIM-";
  for (let i = 0; i < 6; i++) code += chars[randomInt(chars.length)];
  return code;
}

/** A student has done an experiment once they succeeded at it after it was assigned. */
function completion(studentId: string, refId: string, since: string): { score: number | null } | null {
  const item = assignable(refId);
  if (!item) return null;
  const row = getDb()
    .prepare(
      `SELECT COUNT(*) AS n, MAX(score) AS score FROM lab_results
       WHERE user_id = ? AND scenario = ? AND success = 1 AND created_at >= ?`
    )
    .get(studentId, item.scenario, since) as { n: number; score: number | null };
  return row.n > 0 ? { score: row.score } : null;
}

export const GET = handler(async () => {
  const user = await getCurrentUser();
  if (!user) return fail("unauthorized", 401);
  const db = getDb();

  if (canTeach(user.role)) {
    const classes = db
      .prepare(
        `SELECT c.id, c.name, c.grade, c.join_code AS joinCode, c.created_at AS createdAt,
                (SELECT COUNT(*) FROM class_members cm WHERE cm.class_id = c.id) AS studentCount
         FROM classes c
         WHERE c.teacher_id = ?
         ORDER BY c.created_at DESC`
      )
      .all(user.id) as {
      id: string;
      name: string;
      grade: string;
      joinCode: string;
      createdAt: string;
      studentCount: number;
    }[];

    const enriched = classes.map((cls) => {
      const students = db
        .prepare(
          `SELECT u.id, u.full_name AS fullName, cm.joined_at AS joinedAt,
                  (SELECT COUNT(*) FROM lab_results lr WHERE lr.user_id = u.id AND lr.success = 1) AS labsCompleted,
                  (SELECT ROUND(AVG(qr.score)) FROM quiz_results qr WHERE qr.user_id = u.id) AS quizAvg
           FROM class_members cm
           JOIN users u ON u.id = cm.student_id
           WHERE cm.class_id = ?
           ORDER BY cm.joined_at DESC`
        )
        .all(cls.id) as { id: string; fullName: string }[];

      const assignments = db
        .prepare(
          `SELECT id, title, type, ref_id AS refId, due_at AS dueAt, created_at AS createdAt
           FROM assignments
           WHERE class_id = ?
           ORDER BY created_at DESC`
        )
        .all(cls.id) as { id: string; refId: string; createdAt: string }[];

      const tracked = assignments.map((a) => ({
        ...a,
        done: students.flatMap((st) => {
          const result = completion(st.id, a.refId, a.createdAt);
          return result ? [{ studentId: st.id, fullName: st.fullName, score: result.score }] : [];
        }),
      }));

      return { ...cls, students, assignments: tracked };
    });

    return ok({ classes: enriched });
  }

  // Student view: classes they joined + assignments
  const joined = db
    .prepare(
      `SELECT c.id, c.name, c.grade, c.join_code AS joinCode, u.full_name AS teacherName, cm.joined_at AS joinedAt
       FROM class_members cm
       JOIN classes c ON c.id = cm.class_id
       JOIN users u ON u.id = c.teacher_id
       WHERE cm.student_id = ?
       ORDER BY cm.joined_at DESC`
    )
    .all(user.id) as {
    id: string;
    name: string;
    grade: string;
    joinCode: string;
    teacherName: string;
    joinedAt: string;
  }[];

  const assignments = db
    .prepare(
      `SELECT a.id, a.title, a.type, a.ref_id AS refId, a.due_at AS dueAt, a.created_at AS createdAt, c.name AS className
       FROM assignments a
       JOIN class_members cm ON cm.class_id = a.class_id
       JOIN classes c ON c.id = a.class_id
       WHERE cm.student_id = ?
       ORDER BY a.created_at DESC`
    )
    .all(user.id) as { refId: string; createdAt: string }[];

  return ok({
    classes: joined,
    assignments: assignments.map((a) => ({
      ...a,
      href: assignable(a.refId)?.href ?? "/quizzes",
      done: completion(user.id, a.refId, a.createdAt),
    })),
  });
});

export const POST = handler(
  async (request) => {
    const user = await getCurrentUser();
    if (!user) return fail("unauthorized", 401);
    const { data, error } = await parseBody(request, postSchema);
    if (error) return error;
    const db = getDb();

    if (data.action === "create_class") {
      if (!canTeach(user.role)) {
        return fail("forbidden", 403);
      }
      const id = newId();
      let joinCode = generateJoinCode();
      while (db.prepare("SELECT 1 FROM classes WHERE join_code = ?").get(joinCode)) joinCode = generateJoinCode();
      db.prepare(
        "INSERT INTO classes (id, teacher_id, name, grade, join_code, created_at) VALUES (?, ?, ?, ?, ?, ?)"
      ).run(id, user.id, data.name, data.grade, joinCode, now());
      return ok({ id, name: data.name, grade: data.grade, joinCode });
    }

    if (data.action === "join_class") {
      // slows down guessing of class codes
      const limited = rateLimit(request, "join", 10, 15 * 60_000, user.id);
      if (limited) return limited;
      const cls = db
        .prepare("SELECT id, name, grade FROM classes WHERE join_code = ?")
        .get(data.joinCode.toUpperCase()) as { id: string; name: string; grade: string } | undefined;
      if (!cls) return fail("not_found", 404);

      db.prepare(
        "INSERT OR IGNORE INTO class_members (id, class_id, student_id, joined_at) VALUES (?, ?, ?, ?)"
      ).run(newId(), cls.id, user.id, now());
      return ok({ joined: cls });
    }

    if (data.action === "create_assignment") {
      if (!canTeach(user.role)) {
        return fail("forbidden", 403);
      }
      const owns = db
        .prepare("SELECT id FROM classes WHERE id = ? AND teacher_id = ?")
        .get(data.classId, user.id);
      if (!owns && user.role !== "admin") return fail("forbidden", 403);

      if (data.type === "experiment" && !assignable(data.refId)) return fail("validation", 400, { refId: ["Unknown experiment"] });
      const id = newId();
      db.prepare(
        "INSERT INTO assignments (id, class_id, title, type, ref_id, due_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
      ).run(id, data.classId, data.title, data.type, data.refId, data.dueAt ?? null, now());
      return ok({ id });
    }

    return fail("validation", 400);
  },
  { mutating: true }
);
