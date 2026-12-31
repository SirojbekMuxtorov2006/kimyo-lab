import { fail, handler, ok } from "@/server/http";
import { handleUpdate, safeEqual, telegramConfig, type TgUpdate } from "@/server/telegram";

export const POST = handler(async (request) => {
  const config = telegramConfig();
  if (!config) return fail("not_found", 404);
  const header = request.headers.get("x-telegram-bot-api-secret-token") ?? "";
  if (!safeEqual(header, config.webhookSecret)) return fail("forbidden", 403);
  const update = (await request.json().catch(() => null)) as TgUpdate | null;
  if (!update || typeof update !== "object") return fail("validation", 400);
  await handleUpdate(update);
  return ok({});
});
