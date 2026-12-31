import { z } from "zod";
import { findUserByEmail, issueToken } from "@/server/auth";
import { appUrl, mailTemplate, sendMail } from "@/server/mailer";
import { exposeDevLinks, handler, localeSchema, ok, parseBody, rateLimit } from "@/server/http";

const schema = z.object({ email: z.email().max(254), locale: localeSchema.optional() });

export const POST = handler(
  async (request) => {
    const limited = rateLimit(request, "forgot", 5, 15 * 60_000);
    if (limited) return limited;

    const { data, error } = await parseBody(request, schema);
    if (error) return error;

    const user = findUserByEmail(data.email);
    let devLink: string | undefined;
    if (user) {
      const locale = data.locale ?? user.locale;
      const token = issueToken(user.id, "reset_password");
      const link = appUrl(request, `${locale === "uz" ? "" : `/${locale}`}/reset-password?token=${token}`);
      const mail = mailTemplate("reset", locale, user.full_name, link);
      await sendMail(user.email, mail.subject, mail.body);
      devLink = link;
    }
    // Same response whether or not the account exists (no account enumeration).
    return ok({ sent: true, ...(exposeDevLinks() && devLink ? { devLink } : {}) });
  },
  { mutating: true }
);
