import { z } from "zod";
import { getCurrentUser } from "@/server/auth";
import { getDb, newId, now } from "@/server/db";
import { fail, handler, ok, parseBody } from "@/server/http";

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
    dueAt: z.string().optional(),
  }),
]);

function generateJoinCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "KIM-";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export const GET = handler(async () => {
  const user = await getCurrentUser();
  if (!user) return fail("unauthorized", 401);
  const db = getDb();

  if (user.role === "teacher" || user.role === "admin") {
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
          `SELECT u.id, u.full_name AS fullName, u.email, cm.joined_at AS joinedAt,
                  (SELECT COUNT(*) FROM lab_results lr WHERE lr.user_id = u.id AND lr.success = 1) AS labsCompleted,
                  (SELECT ROUND(AVG(qr.score)) FROM quiz_results qr WHERE qr.user_id = u.id) AS quizAvg
           FROM class_members cm
           JOIN users u ON u.id = cm.student_id
           WHERE cm.class_id = ?
           ORDER BY cm.joined_at DESC`
        )
        .all(cls.id);

      const assignments = db
        .prepare(
          `SELECT id, title, type, ref_id AS refId, due_at AS dueAt, created_at AS createdAt
           FROM assignments
           WHERE class_id = ?
           ORDER BY created_at DESC`
        )
        .all(cls.id);

      return { ...cls, students, assignments };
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
    .all(user.id);

  return ok({ classes: joined, assignments });
});

export const POST = handler(
  async (request) => {
    const user = await getCurrentUser();
    if (!user) return fail("unauthorized", 401);
    const { data, error } = await parseBody(request, postSchema);
    if (error) return error;
    const db = getDb();

    if (data.action === "create_class") {
      if (user.role !== "teacher" && user.role !== "admin") {
        return fail("forbidden", 403);
      }
      const id = newId();
      const joinCode = generateJoinCode();
      db.prepare(
        "INSERT INTO classes (id, teacher_id, name, grade, join_code, created_at) VALUES (?, ?, ?, ?, ?, ?)"
      ).run(id, user.id, data.name, data.grade, joinCode, now());
      return ok({ id, name: data.name, grade: data.grade, joinCode });
    }

    if (data.action === "join_class") {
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
      if (user.role !== "teacher" && user.role !== "admin") {
        return fail("forbidden", 403);
      }
      const owns = db
        .prepare("SELECT id FROM classes WHERE id = ? AND teacher_id = ?")
        .get(data.classId, user.id);
      if (!owns && user.role !== "admin") return fail("forbidden", 403);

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
