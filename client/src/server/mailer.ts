import { getDb, newId, now } from "./db";

/**
 * Outgoing email.
 *
 * - If `RESEND_API_KEY` is set, mail is sent through the Resend HTTP API
 *   (from `MAIL_FROM`, e.g. "Fanxona <no-reply@kimyolab.uz>").
 * - Every message is also written to the `email_outbox` table and logged to
 *   the server console, so flows are testable locally without an SMTP server.
 */
export async function sendMail(to: string, subject: string, body: string): Promise<void> {
  getDb()
    .prepare("INSERT INTO email_outbox (id, to_email, subject, body, created_at) VALUES (?, ?, ?, ?, ?)")
    .run(newId(), to, subject, body, now());

  const apiKey = process.env.RESEND_API_KEY;
  if (apiKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.MAIL_FROM ?? "Fanxona <no-reply@kimyolab.uz>",
          to: [to],
          subject,
          text: body,
        }),
      });
      if (!res.ok) console.error("[mail] Resend error", res.status, await res.text());
    } catch (error) {
      console.error("[mail] Resend request failed", error);
    }
    return;
  }

  console.info(`\n[mail] → ${to}\n[mail] ${subject}\n${body}\n`);
}

export const mailEnabled = () => Boolean(process.env.RESEND_API_KEY);

/** Absolute app URL used in emailed links. */
export function appUrl(request: Request, path: string): string {
  // Never build e-mailed links from the Host header in production: it can be forged.
  if (!process.env.APP_URL && process.env.NODE_ENV === "production") throw new Error("APP_URL is required in production");
  const base = process.env.APP_URL ?? new URL(request.url).origin;
  return new URL(path, base).toString();
}

type Locale = "uz" | "ru" | "en";

const templates = {
  verify: {
    uz: { subject: "Fanxona: pochtangizni tasdiqlang", line: "Hisobingizni faollashtirish uchun havolani oching (48 soat amal qiladi):" },
    ru: { subject: "Fanxona: подтвердите почту", line: "Откройте ссылку, чтобы активировать аккаунт (действует 48 часов):" },
    en: { subject: "Fanxona: confirm your email", line: "Open this link to activate your account (valid for 48 hours):" },
  },
  reset: {
    uz: { subject: "Fanxona: parolni tiklash", line: "Yangi parol o‘rnatish uchun havolani oching (1 soat amal qiladi). Agar siz so‘ramagan bo‘lsangiz, xatni e’tiborsiz qoldiring:" },
    ru: { subject: "Fanxona: восстановление пароля", line: "Откройте ссылку, чтобы задать новый пароль (действует 1 час). Если вы не запрашивали — проигнорируйте письмо:" },
    en: { subject: "Fanxona: reset your password", line: "Open this link to set a new password (valid for 1 hour). If you didn't request it, ignore this email:" },
  },
} as const;

export function mailTemplate(kind: keyof typeof templates, locale: string, name: string, link: string) {
  const l: Locale = locale === "ru" || locale === "en" ? locale : "uz";
  const t = templates[kind][l];
  const hello = l === "ru" ? "Здравствуйте" : l === "en" ? "Hello" : "Assalomu alaykum";
  return { subject: t.subject, body: `${hello}, ${name}!\n\n${t.line}\n${link}\n\n— Fanxona` };
}
