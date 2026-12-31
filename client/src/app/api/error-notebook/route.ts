import { z } from "zod";
import { getCurrentUser } from "@/server/auth";
import { getDb, newId, now } from "@/server/db";
import { fail, handler, ok, parseBody } from "@/server/http";

const createErrorSchema = z.object({
  topic: z.string().trim().min(1).max(100),
  question: z.string().trim().min(2).max(500),
  wrongAnswer: z.string().trim().min(1).max(300),
  correctAnswer: z.string().trim().min(1).max(300),
  explanation: z.string().trim().min(1).max(1000),
});

const patchErrorSchema = z.object({
  id: z.string().trim().min(1),
  mastered: z.boolean(),
});

export const GET = handler(async () => {
  const user = await getCurrentUser();
  if (!user) return fail("unauthorized", 401);
  const entries = getDb()
    .prepare(
      `SELECT id, topic, question, wrong_answer AS wrongAnswer, correct_answer AS correctAnswer,
              explanation, mastered, created_at AS createdAt
       FROM error_notebook
       WHERE user_id = ?
       ORDER BY mastered ASC, created_at DESC
       LIMIT 100`
    )
    .all(user.id);
  return ok({ entries });
});

export const POST = handler(
  async (request) => {
    const user = await getCurrentUser();
    if (!user) return fail("unauthorized", 401);
    const { data, error } = await parseBody(request, createErrorSchema);
    if (error) return error;

    const id = newId();
    getDb()
      .prepare(
        `INSERT INTO error_notebook (id, user_id, topic, question, wrong_answer, correct_answer, explanation, mastered, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)`
      )
      .run(id, user.id, data.topic, data.question, data.wrongAnswer, data.correctAnswer, data.explanation, now());
    return ok({ id });
  },
  { mutating: true }
);

export const PATCH = handler(
  async (request) => {
    const user = await getCurrentUser();
    if (!user) return fail("unauthorized", 401);
    const { data, error } = await parseBody(request, patchErrorSchema);
    if (error) return error;

    getDb()
      .prepare("UPDATE error_notebook SET mastered = ? WHERE id = ? AND user_id = ?")
      .run(data.mastered ? 1 : 0, data.id, user.id);
    return ok({ updated: true });
  },
  { mutating: true }
);
