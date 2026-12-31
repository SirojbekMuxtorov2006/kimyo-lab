import { cookies } from "next/headers";
import { createSession, toPublicUser } from "@/server/auth";
import { trackEvent } from "@/server/analytics";
import { clientIp, handler, ok } from "@/server/http";
import { TELEGRAM_COOKIE, pollLogin } from "@/server/telegram";

export const POST = handler(
  async (request) => {
    const jar = await cookies();
    const secret = jar.get(TELEGRAM_COOKIE)?.value;
    if (!secret) return ok({ status: "expired" as const });

    const result = await pollLogin(secret);
    if (result.status !== "confirmed") return ok({ status: result.status });

    jar.delete(TELEGRAM_COOKIE);
    await createSession(result.user.id, { remember: true, userAgent: request.headers.get("user-agent"), ip: clientIp(request) });
    trackEvent(result.user.id, "user_login", { role: result.user.role, method: "telegram" });
    return ok({ status: "confirmed" as const, user: toPublicUser(result.user) });
  },
  { mutating: true }
);
