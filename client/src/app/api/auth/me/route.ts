import { getCurrentUser, toPublicUser } from "@/server/auth";
import { handler, ok } from "@/server/http";

export const GET = handler(async () => {
  const user = await getCurrentUser();
  return ok({ user: user ? toPublicUser(user) : null }, { headers: { "Cache-Control": "no-store" } });
});
