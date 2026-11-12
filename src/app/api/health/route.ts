import { getDb } from "@/server/db";
import { handler, ok } from "@/server/http";

export const GET = handler(async () => {
  getDb().prepare("SELECT 1").get();
  return ok({ status: "ok", time: new Date().toISOString() });
});
