import { z } from "zod";
import {
  destroyAllSessions,
  createSession,
  destroySession,
  findUserById,
  getCurrentUser,
  hashPassword,
  isPasswordless,
  toPublicUser,
  verifyPassword,
} from "@/server/auth";
import { deleteVideoFilesOf } from "@/server/videos";
import { getDb, now } from "@/server/db";
import { clientIp, fail, handler, ok, parseBody, rateLimit } from "@/server/http";

const updateSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(32).optional().nullable(),
  grade: z.string().trim().max(32).optional().nullable(),
  region: z.string().trim().max(80).optional().nullable(),
  district: z.string().trim().max(80).optional().nullable(),
  locale: z.enum(["uz", "ru", "en"]).optional(),
  currentPassword: z.string().max(200).optional(),
  newPassword: z.string().min(8).max(200).optional(),
});

/** Profile + learning stats for the signed-in user. */
export const GET = handler(async () => {
  const user = await getCurrentUser();
  if (!user) return fail("unauthorized", 401);
  const db = getDb();
  const stats = db
    .prepare(
      `SELECT
         (SELECT COUNT(*) FROM lab_journal WHERE user_id = ?) AS reactions,
         (SELECT COUNT(*) FROM lab_results WHERE user_id = ?) AS attempts,
         (SELECT COUNT(*) FROM lab_results WHERE user_id = ? AND success = 1) AS completed,
         (SELECT ROUND(AVG(score)) FROM lab_results WHERE user_id = ? AND score IS NOT NULL) AS avgScore,
         (SELECT COUNT(*) FROM quiz_results WHERE user_id = ?) AS quizzes,
         (SELECT ROUND(AVG(score)) FROM quiz_results WHERE user_id = ?) AS quizAvg`
    )
    .get(user.id, user.id, user.id, user.id, user.id, user.id);
  return ok({ user: toPublicUser(user), stats }, { headers: { "Cache-Control": "no-store" } });
});

export const PATCH = handler(
  async (request) => {
    const user = await getCurrentUser();
    if (!user) return fail("unauthorized", 401);
    const { data, error } = await parseBody(request, updateSchema);
    if (error) return error;
    const db = getDb();
    const ts = now();

    if (data.newPassword) {
      const limited = rateLimit(request, "password", 10, 15 * 60_000, user.id);
      if (limited) return limited;
      if (!data.currentPassword || !(await verifyPassword(data.currentPassword, user.password_hash))) {
        return fail("invalid_credentials", 401);
      }
      db.prepare("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?").run(
        await hashPassword(data.newPassword),
        ts,
        user.id
      );
      // sign every other device out, keep this one
      destroyAllSessions(user.id);
      await createSession(user.id, { remember: true, userAgent: request.headers.get("user-agent"), ip: clientIp(request) });
    }
    if (data.fullName !== undefined) {
      db.prepare("UPDATE users SET full_name = ?, updated_at = ? WHERE id = ?").run(data.fullName, ts, user.id);
    }
    if (data.phone !== undefined) {
      db.prepare("UPDATE users SET phone = ?, updated_at = ? WHERE id = ?").run(data.phone || null, ts, user.id);
    }
    if (data.grade !== undefined) {
      db.prepare("UPDATE users SET grade = ?, updated_at = ? WHERE id = ?").run(data.grade || null, ts, user.id);
    }
    if (data.region !== undefined) {
      db.prepare("UPDATE users SET region = ?, updated_at = ? WHERE id = ?").run(data.region || null, ts, user.id);
    }
    if (data.district !== undefined) {
      db.prepare("UPDATE users SET district = ?, updated_at = ? WHERE id = ?").run(data.district || null, ts, user.id);
    }
    if (data.locale !== undefined) {
      db.prepare("UPDATE users SET locale = ?, updated_at = ? WHERE id = ?").run(data.locale, ts, user.id);
    }

    return ok({ user: toPublicUser(findUserById(user.id)!) });
  },
  { mutating: true }
);

/** Deletes the account and all related data. Requires the password. */
export const DELETE = handler(
  async (request) => {
    const user = await getCurrentUser();
    if (!user) return fail("unauthorized", 401);
    const { data, error } = await parseBody(request, z.object({ password: z.string().max(200).default("") }));
    if (error) return error;
    const limited = rateLimit(request, "password", 10, 15 * 60_000, user.id);
    if (limited) return limited;
    if (!isPasswordless(user) && !(await verifyPassword(data.password, user.password_hash))) {
      return fail("invalid_credentials", 401);
    }
    destroyAllSessions(user.id);
    getDb().prepare("DELETE FROM telegram_contacts WHERE telegram_id = (SELECT telegram_id FROM users WHERE id = ?)").run(user.id);
    deleteVideoFilesOf(user.id);
    getDb().prepare("DELETE FROM users WHERE id = ?").run(user.id);
    await destroySession();
    return ok({ deleted: true });
  },
  { mutating: true }
);
