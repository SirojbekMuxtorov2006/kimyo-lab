import { z } from "zod";
import { createSession, toPublicUser } from "@/server/auth";
import { trackEvent } from "@/server/analytics";
import { clientIp, fail, handler, ok, parseBody, rateLimit } from "@/server/http";
import { normalizePhone, verifyOtp } from "@/server/phone-otp";
import { telegramConfig } from "@/server/telegram";

const schema = z.object({ phone: z.string().max(32), code: z.string().regex(/^\d{6}$/) });

export const POST = handler(
  async (request) => {
    if (!telegramConfig()) return fail("not_found", 404);
    const limited = rateLimit(request, "otp-verify", 30, 10 * 60_000);
    if (limited) return limited;
    const { data, error } = await parseBody(request, schema);
    if (error) return error;
    const phone = normalizePhone(data.phone);
    const user = phone ? await verifyOtp(phone, data.code) : null;
    if (!user) return fail("invalid_credentials", 401);
    await createSession(user.id, { remember: true, userAgent: request.headers.get("user-agent"), ip: clientIp(request) });
    trackEvent(user.id, "user_login", { role: user.role, method: "phone" });
    return ok({ user: toPublicUser(user) });
  },
  { mutating: true }
);
