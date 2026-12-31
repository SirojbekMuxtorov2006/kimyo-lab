import { z } from "zod";
import { createSession, findUserByEmail, hashPassword, toPublicUser, verifyPassword } from "@/server/auth";
import { trackEvent } from "@/server/analytics";
import { clientIp, fail, handler, ok, parseBody, rateLimit } from "@/server/http";

const schema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(200),
  remember: z.boolean().optional().default(true),
});

// Used to keep response timing similar when the email does not exist.
let dummyHash: Promise<string> | null = null;

export const POST = handler(
  async (request) => {
    const limited = rateLimit(request, "login", 200, 15 * 60_000);
    if (limited) return limited;

    const { data, error } = await parseBody(request, schema);
    if (error) return error;

    const emailLimited = rateLimit(request, "login-email", 10, 15 * 60_000, data.email.trim().toLowerCase());
    if (emailLimited) return emailLimited;

    const user = findUserByEmail(data.email);
    if (!user) {
      dummyHash ??= hashPassword("not-a-real-password");
      await verifyPassword(data.password, await dummyHash);
      return fail("invalid_credentials", 401);
    }
    if (!(await verifyPassword(data.password, user.password_hash))) return fail("invalid_credentials", 401);

    await createSession(user.id, {
      remember: data.remember,
      userAgent: request.headers.get("user-agent"),
      ip: clientIp(request),
    });
    trackEvent(user.id, "user_login", { role: user.role });
    return ok({ user: toPublicUser(user) });
  },
  { mutating: true }
);
