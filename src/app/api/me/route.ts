import { z } from "zod";
import { destroyAllSessions, destroySession, findUserById, getCurrentUser, hashPassword, toPublicUser, verifyPassword } from "@/server/auth";
import { getDb, now } from "@/server/db";
import { fail, handler, ok, parseBody } from "@/server/http";

const updateSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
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

    if (data.newPassword) {
      if (!data.currentPassword || !(await verifyPassword(data.currentPassword, user.password_hash))) {
        return fail("invalid_credentials", 401);
      }
      db.prepare("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?").run(await hashPassword(data.newPassword), now(), user.id);
    }
    if (data.fullName) db.prepare("UPDATE users SET full_name = ?, updated_at = ? WHERE id = ?").run(data.fullName, now(), user.id);
    if (data.locale) db.prepare("UPDATE users SET locale = ?, updated_at = ? WHERE id = ?").run(data.locale, now(), user.id);

    return ok({ user: toPublicUser(findUserById(user.id)!) });
  },
  { mutating: true }
);

/** Deletes the account and all related data. Requires the password. */
export const DELETE = handler(
  async (request) => {
    const user = await getCurrentUser();
    if (!user) return fail("unauthorized", 401);
    const { data, error } = await parseBody(request, z.object({ password: z.string().min(1).max(200) }));
    if (error) return error;
    if (!(await verifyPassword(data.password, user.password_hash))) return fail("invalid_credentials", 401);
    destroyAllSessions(user.id);
    getDb().prepare("DELETE FROM users WHERE id = ?").run(user.id);
    await destroySession();
    return ok({ deleted: true });
  },
  { mutating: true }
);
