import { getCurrentUser, issueToken } from "@/server/auth";
import { appUrl, mailTemplate, sendMail } from "@/server/mailer";
import { exposeDevLinks, fail, handler, ok, rateLimit } from "@/server/http";

export const POST = handler(
  async (request) => {
    const user = await getCurrentUser();
    if (!user) return fail("unauthorized", 401);
    if (user.email_verified) return ok({ alreadyVerified: true });

    const limited = rateLimit(request, `resend:${user.id}`, 5, 60 * 60_000);
    if (limited) return limited;

    const token = issueToken(user.id, "verify_email");
    const prefix = user.locale === "uz" ? "" : `/${user.locale}`;
    const link = appUrl(request, `${prefix}/verify-email?token=${token}`);
    const mail = mailTemplate("verify", user.locale, user.full_name, link);
    await sendMail(user.email, mail.subject, mail.body);
    return ok({ sent: true, ...(exposeDevLinks() ? { devLink: link } : {}) });
  },
  { mutating: true }
);
