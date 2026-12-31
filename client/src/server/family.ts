import { createHash, randomInt } from "node:crypto";
import { getDb, newId, now } from "./db";

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_TTL_MS = 24 * 60 * 60_000;
const hash = (code: string) => createHash("sha256").update(code.trim().toUpperCase()).digest("hex");

/** A student hands this code to a parent: single use, 24 hours, only the newest one works. */
export function makeParentCode(studentId: string): { code: string; expiresAt: string } {
  let code = "OTA-";
  for (let i = 0; i < 8; i++) code += CODE_CHARS[randomInt(CODE_CHARS.length)];
  const expiresAt = new Date(Date.now() + CODE_TTL_MS).toISOString();
  const db = getDb();
  db.prepare("DELETE FROM parent_codes WHERE student_id = ?").run(studentId);
  db.prepare("INSERT INTO parent_codes (code_hash, student_id, expires_at) VALUES (?, ?, ?)").run(hash(code), studentId, expiresAt);
  return { code, expiresAt };
}

export function linkParent(parentId: string, code: string): boolean {
  const db = getDb();
  const row = db
    .prepare("DELETE FROM parent_codes WHERE code_hash = ? AND expires_at > ? RETURNING student_id AS studentId")
    .get(hash(code), now()) as { studentId: string } | undefined;
  if (!row || row.studentId === parentId) return false;
  db.prepare("INSERT OR IGNORE INTO parent_links (id, parent_id, student_id, created_at) VALUES (?, ?, ?, ?)").run(
    newId(),
    parentId,
    row.studentId,
    now()
  );
  return true;
}

/** Either side of a link may remove it, nobody else. */
export function unlink(linkId: string, userId: string): boolean {
  const res = getDb()
    .prepare("DELETE FROM parent_links WHERE id = ? AND (parent_id = ? OR student_id = ?)")
    .run(linkId, userId, userId);
  return Number(res.changes) > 0;
}

/** Successful experiments and quizzes for each of the last seven days, oldest first. */
export function weekActivity(studentId: string): { day: string; count: number }[] {
  const days = Array.from({ length: 7 }, (_, i) => new Date(Date.now() - (6 - i) * 86_400_000).toISOString().slice(0, 10));
  const rows = getDb()
    .prepare(
      `SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS n FROM (
         SELECT created_at FROM lab_results WHERE user_id = ? AND success = 1
         UNION ALL SELECT created_at FROM quiz_results WHERE user_id = ?
       ) GROUP BY day`
    )
    .all(studentId, studentId) as { day: string; n: number }[];
  return days.map((day) => ({ day, count: rows.find((r) => r.day === day)?.n ?? 0 }));
}

export function childrenOf(parentId: string) {
  const db = getDb();
  const kids = db
    .prepare(
      `SELECT l.id AS linkId, u.id, u.full_name AS fullName, u.grade,
              (SELECT COUNT(*) FROM lab_results WHERE user_id = u.id AND success = 1) AS completed,
              (SELECT ROUND(AVG(score)) FROM lab_results WHERE user_id = u.id AND score IS NOT NULL) AS avgScore,
              (SELECT COUNT(*) FROM quiz_results WHERE user_id = u.id) AS quizzes,
              (SELECT ROUND(AVG(score)) FROM quiz_results WHERE user_id = u.id) AS quizAvg,
              (SELECT COUNT(*) FROM class_members WHERE student_id = u.id) AS classes
       FROM parent_links l JOIN users u ON u.id = l.student_id
       WHERE l.parent_id = ? ORDER BY l.created_at`
    )
    .all(parentId) as {
    linkId: string;
    id: string;
    fullName: string;
    grade: string | null;
    completed: number;
    avgScore: number | null;
    quizzes: number;
    quizAvg: number | null;
    classes: number;
  }[];
  return kids.map((k) => ({ ...k, week: weekActivity(k.id) }));
}

export function parentsOf(studentId: string) {
  return getDb()
    .prepare(
      `SELECT l.id AS linkId, u.full_name AS fullName FROM parent_links l
       JOIN users u ON u.id = l.parent_id WHERE l.student_id = ? ORDER BY l.created_at`
    )
    .all(studentId) as { linkId: string; fullName: string }[];
}

/**
 * Telegram sign-up always creates a student. Such an account may become a parent
 * or a teacher, but only before it has been used as a student.
 */
export function canChooseRole(user: { id: string; role: string; email: string }): boolean {
  if (user.role !== "student" || !user.email.endsWith("@telegram.invalid")) return false;
  const row = getDb()
    .prepare(
      `SELECT (SELECT COUNT(*) FROM lab_results WHERE user_id = ?) + (SELECT COUNT(*) FROM quiz_results WHERE user_id = ?)
            + (SELECT COUNT(*) FROM class_members WHERE student_id = ?) + (SELECT COUNT(*) FROM parent_links WHERE student_id = ?) AS n`
    )
    .get(user.id, user.id, user.id, user.id) as { n: number };
  return row.n === 0;
}
