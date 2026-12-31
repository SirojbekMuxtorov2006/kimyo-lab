import { z } from "zod";
import { getCurrentUser } from "@/server/auth";
import { trackEvent } from "@/server/analytics";
import { getDb, newId, now } from "@/server/db";
import { fail, handler, ok, parseBody } from "@/server/http";

const schema = z.object({
  scenario: z.string().trim().min(1).max(200),
  mode: z.enum(["demo", "practice", "free", "exam"]),
  score: z.number().int().min(0).max(100).nullable(),
  success: z.boolean(),
  stepsDone: z.number().int().min(0).max(100),
  stepsTotal: z.number().int().min(0).max(100),
  mistakes: z.number().int().min(0).max(1000),
});

export const GET = handler(async () => {
  const user = await getCurrentUser();
  if (!user) return fail("unauthorized", 401);
  const rows = getDb()
    .prepare(
      `SELECT id, scenario, mode, score, success, steps_done AS stepsDone, steps_total AS stepsTotal,
              mistakes, created_at AS createdAt
       FROM lab_results WHERE user_id = ? ORDER BY created_at DESC LIMIT 100`
    )
    .all(user.id) as Array<Record<string, unknown>>;
  // every experiment ever passed, not limited to the latest 100 attempts
  const completed = getDb().prepare("SELECT DISTINCT scenario FROM lab_results WHERE user_id = ? AND success = 1").all(user.id) as { scenario: string }[];
  return ok(
    { results: rows.map((r) => ({ ...r, success: r.success === 1 })), completed: completed.map((r) => r.scenario) },
    { headers: { "Cache-Control": "no-store" } }
  );
});

export const POST = handler(
  async (request) => {
    const user = await getCurrentUser();
    if (!user) return fail("unauthorized", 401);
    const { data, error } = await parseBody(request, schema);
    if (error) return error;
    const id = newId();
    const ts = now();
    const db = getDb();
    db.prepare(
      `INSERT INTO lab_results (id, user_id, scenario, mode, score, success, steps_done, steps_total, mistakes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(id, user.id, data.scenario, data.mode, data.score, data.success ? 1 : 0, data.stepsDone, data.stepsTotal, data.mistakes, ts);

    trackEvent(user.id, "lab_complete", {
      scenario: data.scenario,
      mode: data.mode,
      score: data.score,
      success: data.success,
    });

    return ok({ id }, { status: 201 });
  },
  { mutating: true }
);
