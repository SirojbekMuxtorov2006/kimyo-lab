import { z } from "zod";
import { getCurrentUser } from "@/server/auth";
import { getDb, newId } from "@/server/db";
import { fail, handler, ok, parseBody } from "@/server/http";

const MAX_ENTRIES = 200;

const schema = z.object({
  entries: z
    .array(
      z.object({
        scenario: z.string().trim().min(1).max(200),
        equation: z.string().trim().min(1).max(300),
        at: z.iso.datetime().optional(),
      })
    )
    .min(1)
    .max(20),
});

export const GET = handler(async () => {
  const user = await getCurrentUser();
  if (!user) return fail("unauthorized", 401);
  const rows = getDb()
    .prepare("SELECT id, scenario, equation, created_at AS at FROM lab_journal WHERE user_id = ? ORDER BY created_at DESC LIMIT ?")
    .all(user.id, MAX_ENTRIES);
  return ok({ entries: rows }, { headers: { "Cache-Control": "no-store" } });
});

export const POST = handler(
  async (request) => {
    const user = await getCurrentUser();
    if (!user) return fail("unauthorized", 401);
    const { data, error } = await parseBody(request, schema);
    if (error) return error;

    const db = getDb();
    const insert = db.prepare("INSERT INTO lab_journal (id, user_id, scenario, equation, created_at) VALUES (?, ?, ?, ?, ?)");
    db.exec("BEGIN");
    try {
      for (const e of data.entries) insert.run(newId(), user.id, e.scenario, e.equation, e.at ?? new Date().toISOString());
      // Keep only the newest MAX_ENTRIES rows per user.
      db.prepare(
        `DELETE FROM lab_journal WHERE user_id = ? AND id NOT IN
           (SELECT id FROM lab_journal WHERE user_id = ? ORDER BY created_at DESC LIMIT ?)`
      ).run(user.id, user.id, MAX_ENTRIES);
      db.exec("COMMIT");
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
    return ok({ saved: data.entries.length }, { status: 201 });
  },
  { mutating: true }
);

export const DELETE = handler(
  async () => {
    const user = await getCurrentUser();
    if (!user) return fail("unauthorized", 401);
    getDb().prepare("DELETE FROM lab_journal WHERE user_id = ?").run(user.id);
    return ok({ cleared: true });
  },
  { mutating: true }
);
