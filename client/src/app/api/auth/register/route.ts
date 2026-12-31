import { z } from "zod";
import { PUBLIC_REGISTER_ROLES, createSession, createUser, findUserByEmail, issueToken, toPublicUser } from "@/server/auth";
import { trackEvent } from "@/server/analytics";
import { appUrl, mailTemplate, sendMail } from "@/server/mailer";
import { clientIp, exposeDevLinks, fail, handler, localeSchema, ok, parseBody, rateLimit } from "@/server/http";

const schema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.email().max(254),
  password: z.string().min(8).max(200),
  role: z.enum(PUBLIC_REGISTER_ROLES),
  locale: localeSchema.optional(),
});

export const POST = handler(
  async (request) => {
    const limited = rateLimit(request, "register", 120, 60 * 60_000);
    if (limited) return limited;

    const { data, error } = await parseBody(request, schema);
    if (error) return error;

    if (findUserByEmail(data.email)) return fail("email_taken", 409);

    const locale = data.locale ?? "uz";
    const user = await createUser({ ...data, locale });
    await createSession(user.id, { remember: true, userAgent: request.headers.get("user-agent"), ip: clientIp(request) });
    trackEvent(user.id, "user_register", { role: user.role, locale });

    const token = issueToken(user.id, "verify_email");
    const link = appUrl(request, `${locale === "uz" ? "" : `/${locale}`}/verify-email?token=${token}`);
    const mail = mailTemplate("verify", locale, user.full_name, link);
    await sendMail(user.email, mail.subject, mail.body);

    return ok({ user: toPublicUser(user), ...(exposeDevLinks() ? { devLink: link } : {}) }, { status: 201 });
  },
  { mutating: true }
);
