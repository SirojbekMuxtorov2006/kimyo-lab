import { cookies } from "next/headers";
import { z } from "zod";
import { fail, handler, localeSchema, ok, parseBody, rateLimit } from "@/server/http";
import { LOGIN_TTL_MS, TELEGRAM_COOKIE, startLogin, telegramConfig } from "@/server/telegram";

const schema = z.object({ locale: localeSchema.default("uz") });

export const POST = handler(
  async (request) => {
    const config = telegramConfig();
    if (!config) return fail("not_found", 404);
    const limited = rateLimit(request, "telegram-start", 120, 10 * 60_000);
    if (limited) return limited;
    const { data, error } = await parseBody(request, schema);
    if (error) return error;

    const { startToken, secret, code } = startLogin(data.locale);
    (await cookies()).set(TELEGRAM_COOKIE, secret, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: LOGIN_TTL_MS / 1000,
    });
    return ok({ url: `https://t.me/${config.username}?start=${startToken}`, code });
  },
  { mutating: true }
);
