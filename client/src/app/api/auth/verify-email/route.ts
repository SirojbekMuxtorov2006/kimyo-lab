import { z } from "zod";
import { consumeToken, findUserById, promoteIfAdmin, toPublicUser } from "@/server/auth";
import { getDb, now } from "@/server/db";
import { fail, handler, ok, parseBody, rateLimit } from "@/server/http";

const schema = z.object({ token: z.string().min(20).max(200) });

export const POST = handler(
  async (request) => {
    const limited = rateLimit(request, "verify", 30, 15 * 60_000);
    if (limited) return limited;

    const { data, error } = await parseBody(request, schema);
    if (error) return error;

    const userId = consumeToken(data.token, "verify_email");
    if (!userId) return fail("invalid_token", 400);
    getDb().prepare("UPDATE users SET email_verified = 1, updated_at = ? WHERE id = ?").run(now(), userId);
    promoteIfAdmin(userId);
    return ok({ user: toPublicUser(findUserById(userId)!) });
  },
  { mutating: true }
);
