import { getCurrentUser } from "@/server/auth";
import { getDb } from "@/server/db";
import { fail, handler, ok } from "@/server/http";

/** Admin-only: counts, latest contact messages and subscribers. Admins come from ADMIN_EMAILS. */
export const GET = handler(async () => {
  const user = await getCurrentUser();
  if (!user) return fail("unauthorized", 401);
  if (user.role !== "admin") return fail("forbidden", 403);
  const db = getDb();
  const counts = db
    .prepare(
      `SELECT
         (SELECT COUNT(*) FROM users) AS users,
         (SELECT COUNT(*) FROM users WHERE role = 'teacher') AS teachers,
         (SELECT COUNT(*) FROM contact_messages) AS messages,
         (SELECT COUNT(*) FROM newsletter_subscribers) AS subscribers,
         (SELECT COUNT(*) FROM lab_results) AS labAttempts`
    )
    .get();
  const messages = db
    .prepare("SELECT id, name, email, role, message, status, created_at AS createdAt FROM contact_messages ORDER BY created_at DESC LIMIT 50")
    .all();
  const subscribers = db
    .prepare("SELECT email, locale, created_at AS createdAt FROM newsletter_subscribers ORDER BY created_at DESC LIMIT 50")
    .all();
  const users = db
    .prepare("SELECT id, email, full_name AS fullName, role, email_verified AS emailVerified, created_at AS createdAt FROM users ORDER BY created_at DESC LIMIT 50")
    .all();
  return ok({ counts, messages, subscribers, users }, { headers: { "Cache-Control": "no-store" } });
});
