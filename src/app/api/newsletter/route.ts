import { z } from "zod";
import { getDb, newId, now } from "@/server/db";
import { handler, localeSchema, ok, parseBody, rateLimit } from "@/server/http";

const schema = z.object({ email: z.email().max(254), locale: localeSchema.optional() });

export const POST = handler(
  async (request) => {
    const limited = rateLimit(request, "newsletter", 10, 60 * 60_000);
    if (limited) return limited;

    const { data, error } = await parseBody(request, schema);
    if (error) return error;

    const result = getDb()
      .prepare("INSERT OR IGNORE INTO newsletter_subscribers (id, email, locale, created_at) VALUES (?, ?, ?, ?)")
      .run(newId(), data.email.toLowerCase(), data.locale ?? "uz", now());
    return ok({ subscribed: true, alreadySubscribed: result.changes === 0 });
  },
  { mutating: true }
);
