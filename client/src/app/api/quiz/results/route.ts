import { z } from "zod";
import { getCurrentUser } from "@/server/auth";
import { trackEvent } from "@/server/analytics";
import { getDb, newId, now } from "@/server/db";
import { fail, handler, ok, parseBody, rateLimit } from "@/server/http";
import { quizById } from "@/data/quizzes";

const schema = z.object({
  quizId: z.string().trim().min(1).max(60),
  correct: z.number().int().min(0).max(100),
  total: z.number().int().min(1).max(100),
});

/** The signed-in user's quiz history plus their best score per quiz. */
export const GET = handler(async () => {
  const user = await getCurrentUser();
  if (!user) return fail("unauthorized", 401);
  const db = getDb();
  const results = db
    .prepare(
      `SELECT id, quiz_id AS quizId, correct, total, score, created_at AS createdAt
       FROM quiz_results WHERE user_id = ? ORDER BY created_at DESC LIMIT 50`
    )
    .all(user.id);
  const bestRows = db
    .prepare(`SELECT quiz_id AS quizId, MAX(score) AS best FROM quiz_results WHERE user_id = ? GROUP BY quiz_id`)
    .all(user.id) as { quizId: string; best: number }[];
  const best = Object.fromEntries(bestRows.map((r) => [r.quizId, r.best]));
  return ok({ results, best }, { headers: { "Cache-Control": "no-store" } });
});

export const POST = handler(
  async (request) => {
    const user = await getCurrentUser();
    if (!user) return fail("unauthorized", 401);
    const limited = rateLimit(request, "quiz", 60, 60 * 60 * 1000);
    if (limited) return limited;
    const { data, error } = await parseBody(request, schema);
    if (error) return error;

    const quiz = quizById(data.quizId);
    if (!quiz) return fail("validation", 400, { quizId: ["Unknown quiz"] });
    if (data.total !== quiz.questions.length || data.correct > data.total) {
      return fail("validation", 400, { total: ["Does not match the quiz"] });
    }

    const id = newId();
    const score = Math.round((data.correct / data.total) * 100);
    getDb()
      .prepare(`INSERT INTO quiz_results (id, user_id, quiz_id, correct, total, score, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .run(id, user.id, quiz.id, data.correct, data.total, score, now());

    trackEvent(user.id, "quiz_submit", { quizId: quiz.id, score, correct: data.correct, total: data.total });

    return ok({ id, score }, { status: 201 });
  },
  { mutating: true }
);
