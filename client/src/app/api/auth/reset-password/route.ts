import { z } from "zod";
import { consumeToken, destroyAllSessions, hashPassword, promoteIfAdmin } from "@/server/auth";
import { getDb, now } from "@/server/db";
import { fail, handler, ok, parseBody, rateLimit } from "@/server/http";

const schema = z.object({ token: z.string().min(20).max(200), password: z.string().min(8).max(200) });

export const POST = handler(
  async (request) => {
    const limited = rateLimit(request, "reset", 10, 15 * 60_000);
    if (limited) return limited;

    const { data, error } = await parseBody(request, schema);
    if (error) return error;

    const userId = consumeToken(data.token, "reset_password");
    if (!userId) return fail("invalid_token", 400);

    const hash = await hashPassword(data.password);
    // Clicking the emailed link also proves ownership of the address.
    getDb()
      .prepare("UPDATE users SET password_hash = ?, email_verified = 1, updated_at = ? WHERE id = ?")
      .run(hash, now(), userId);
    destroyAllSessions(userId);
    promoteIfAdmin(userId);
    return ok({ reset: true });
  },
  { mutating: true }
);
