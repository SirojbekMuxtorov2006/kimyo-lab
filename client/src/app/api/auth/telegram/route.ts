import { connection } from "next/server";
import { handler, ok } from "@/server/http";
import { telegramConfig } from "@/server/telegram";

export const GET = handler(async () => {
  await connection(); // read env at request time, not at build time
  return ok({ enabled: Boolean(telegramConfig()) });
});
