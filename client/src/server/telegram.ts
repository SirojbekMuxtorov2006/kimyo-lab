import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { createUser, findUserById, type UserRow } from "./auth";
import { getDb, now } from "./db";
import { normalizePhone, saveContact, sendOtp } from "./phone-otp";

/**
 * "Sign in with Telegram" through the project's own bot.
 *
 * 1. The browser asks for a login: it gets a bot deep link, a two-digit code,
 *    and an httpOnly cookie holding a secret that never reaches Telegram.
 * 2. In the bot the person picks the code they see on the website. This stops
 *    someone signing in as you by sending you their link.
 * 3. The browser polls; once confirmed, only the holder of the cookie gets a session.
 */

export const TELEGRAM_COOKIE = "kimyolab_tg";
export const LOGIN_TTL_MS = 5 * 60_000;

export function telegramConfig() {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const username = process.env.TELEGRAM_BOT_USERNAME?.trim().replace(/^@/, "");
  const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  return token && username && webhookSecret ? { token, username, webhookSecret } : null;
}

export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

export function safeEqual(a: string, b: string) {
  return timingSafeEqual(Buffer.from(sha256(a)), Buffer.from(sha256(b)));
}

export function startLogin(locale: string) {
  const startToken = randomBytes(24).toString("base64url");
  const secret = randomBytes(32).toString("base64url");
  const code = String(randomInt(10, 100));
  const db = getDb();
  db.prepare("DELETE FROM telegram_logins WHERE expires_at <= ?").run(now());
  db.prepare(
    "INSERT INTO telegram_logins (id, secret_hash, code, locale, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(sha256(startToken), sha256(secret), code, locale, new Date(Date.now() + LOGIN_TTL_MS).toISOString(), now());
  return { startToken, secret, code };
}

const BOT_TEXT = {
  uz: {
    pick: "Fanxona saytiga kirish. Saytda ko‘rsatilgan raqamni tanlang.\n\nKirishni o‘zingiz boshlamagan bo‘lsangiz, “Bekor qilish”ni bosing.",
    cancel: "Bekor qilish",
    ok: "Tasdiqlandi ✅ Saytga qayting.",
    no: "Kirish bekor qilindi.",
    expired: "Havola eskirgan. Saytda qaytadan boshlang.",
    hello: "Salom! Telefon raqam bilan kirish uchun pastdagi tugma orqali raqamingizni ulashing. Yoki saytda “Telegram orqali kirish”ni bosing.",
    share: "📱 Raqamni ulashish",
    saved: "Raqam saqlandi ✅ Hozir kirish kodi keladi. Saytda “Telefon raqam orqali kirish” bo‘limida raqamingizni yozing, “Kodim bor” tugmasini bosib, kodni kiriting.",
    ownOnly: "Faqat o‘zingizning raqamingizni ulashing: pastdagi tugmani bosing.",
  },
  ru: {
    pick: "Вход на сайт Fanxona. Выберите число, показанное на сайте.\n\nЕсли вход начали не вы, нажмите «Отмена».",
    cancel: "Отмена",
    ok: "Подтверждено ✅ Вернитесь на сайт.",
    no: "Вход отменён.",
    expired: "Ссылка устарела. Начните заново на сайте.",
    hello: "Привет! Чтобы входить по номеру, поделитесь им кнопкой ниже. Или нажмите на сайте «Войти через Telegram».",
    share: "📱 Поделиться номером",
    saved: "Номер сохранён ✅ Сейчас придёт код. На сайте введите номер, нажмите «У меня есть код» и впишите код.",
    ownOnly: "Поделитесь только своим номером: нажмите кнопку ниже.",
  },
  en: {
    pick: "Sign in to Fanxona. Pick the number shown on the website.\n\nIf you did not start this, press Cancel.",
    cancel: "Cancel",
    ok: "Confirmed ✅ Go back to the website.",
    no: "Sign-in cancelled.",
    expired: "This link has expired. Start again on the website.",
    hello: "Hi! To sign in by phone, share your number with the button below. Or press “Sign in with Telegram” on the website.",
    share: "📱 Share my number",
    saved: "Number saved ✅ A code is coming now. On the website enter your number, press “I have a code” and type it in.",
    ownOnly: "Share only your own number: press the button below.",
  },
};
const textFor = (locale: string) => BOT_TEXT[locale as keyof typeof BOT_TEXT] ?? BOT_TEXT.uz;

export async function botApi(method: string, body: unknown) {
  const config = telegramConfig();
  if (!config) return;
  const res = await fetch(`https://api.telegram.org/bot${config.token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  // never log the URL: it contains the bot token
  if (!res.ok) console.error(`[telegram] ${method} failed with ${res.status}`);
}

interface TgUser {
  id: number;
  first_name?: string;
  last_name?: string;
  language_code?: string;
}

export interface TgUpdate {
  message?: {
    text?: string;
    chat: { id: number; type: string };
    from?: TgUser;
    contact?: { phone_number: string; user_id?: number };
  };
  callback_query?: {
    id: string;
    data?: string;
    from: TgUser;
    message?: { message_id: number; chat: { id: number } };
  };
}

interface LoginRow {
  id: string;
  code: string;
  locale: string;
  status: string;
}

const pendingLogin = (id: string) =>
  getDb()
    .prepare("SELECT id, code, locale, status FROM telegram_logins WHERE id = ? AND status = 'pending' AND expires_at > ?")
    .get(id, now()) as LoginRow | undefined;

/** Three different two-digit numbers including the right one, in random order. */
function choices(code: string) {
  const set = new Set([code]);
  while (set.size < 3) set.add(String(randomInt(10, 100)));
  return [...set].sort();
}

const fullNameOf = (u: TgUser) => [u.first_name, u.last_name].filter(Boolean).join(" ").slice(0, 120) || "Telegram";

const shareKeyboard = (label: string) => ({
  keyboard: [[{ text: label, request_contact: true }]],
  resize_keyboard: true,
  one_time_keyboard: true,
});

export async function handleUpdate(update: TgUpdate) {
  const message = update.message;
  if (message?.contact && message.chat.type === "private" && message.from) {
    const locale = message.from.language_code ?? "uz";
    const text = textFor(locale);
    // Telegram lets anyone forward any contact card: only the sender's own number counts
    const phone = message.contact.user_id === message.from.id ? normalizePhone(message.contact.phone_number) : null;
    if (!phone) {
      await botApi("sendMessage", { chat_id: message.chat.id, text: text.ownOnly, reply_markup: shareKeyboard(text.share) });
      return;
    }
    saveContact(String(message.from.id), phone, fullNameOf(message.from), locale);
    await botApi("sendMessage", { chat_id: message.chat.id, text: text.saved, reply_markup: { remove_keyboard: true } });
    sendOtp(phone);
    return;
  }
  if (message?.text?.startsWith("/start") && message.chat.type === "private" && message.from) {
    const token = message.text.split(/\s+/)[1];
    const login = token ? pendingLogin(sha256(token)) : undefined;
    const text = textFor(login?.locale ?? message.from.language_code ?? "uz");
    if (!login) {
      const expired = token && token !== "phone";
      await botApi("sendMessage", {
        chat_id: message.chat.id,
        text: expired ? text.expired : text.hello,
        reply_markup: expired ? undefined : shareKeyboard(text.share),
      });
      return;
    }
    // callback_data is limited to 64 bytes: 24 hex chars of the id are plenty
    const ref = login.id.slice(0, 24);
    await botApi("sendMessage", {
      chat_id: message.chat.id,
      text: text.pick,
      reply_markup: {
        inline_keyboard: [
          choices(login.code).map((c) => ({ text: c, callback_data: `l:${ref}:${c}` })),
          [{ text: text.cancel, callback_data: `l:${ref}:x` }],
        ],
      },
    });
    return;
  }

  const callback = update.callback_query;
  const match = callback?.data?.match(/^l:([0-9a-f]{24}):(\d{2}|x)$/);
  if (!callback || !match) return;
  const [, ref, picked] = match;
  const db = getDb();
  const login = db
    .prepare("SELECT id, code, locale, status FROM telegram_logins WHERE id LIKE ? AND status = 'pending' AND expires_at > ?")
    .get(`${ref}%`, now()) as LoginRow | undefined;
  const text = textFor(login?.locale ?? callback.from.language_code ?? "uz");
  let reply = text.expired;

  if (login && picked === login.code) {
    const name = [callback.from.first_name, callback.from.last_name].filter(Boolean).join(" ").slice(0, 120);
    db.prepare("UPDATE telegram_logins SET status = 'confirmed', telegram_id = ?, full_name = ? WHERE id = ? AND status = 'pending'")
      .run(String(callback.from.id), name || "Telegram", login.id);
    reply = text.ok;
  } else if (login) {
    // wrong number or cancel: the attempt is burned
    db.prepare("UPDATE telegram_logins SET status = 'rejected' WHERE id = ?").run(login.id);
    reply = text.no;
  }

  await botApi("answerCallbackQuery", { callback_query_id: callback.id });
  if (callback.message) {
    await botApi("editMessageText", {
      chat_id: callback.message.chat.id,
      message_id: callback.message.message_id,
      text: reply,
    });
  }
}

export type PollResult =
  | { status: "pending" | "rejected" | "expired" }
  | { status: "confirmed"; user: UserRow };

/** Exchanges a confirmed login for its user, exactly once. */
export async function pollLogin(secret: string): Promise<PollResult> {
  const db = getDb();
  const row = db
    .prepare(
      "SELECT id, status, telegram_id, full_name, locale FROM telegram_logins WHERE secret_hash = ? AND expires_at > ?"
    )
    .get(sha256(secret), now()) as
    | { id: string; status: string; telegram_id: string; full_name: string; locale: string }
    | undefined;
  if (!row || row.status === "used") return { status: "expired" };
  if (row.status === "pending" || row.status === "rejected") return { status: row.status };

  const claimed = db.prepare("UPDATE telegram_logins SET status = 'used' WHERE id = ? AND status = 'confirmed'").run(row.id);
  if (claimed.changes !== 1) return { status: "expired" };

  return { status: "confirmed", user: await findOrCreateTelegramUser(row.telegram_id, row.full_name, row.locale) };
}

export async function findOrCreateTelegramUser(telegramId: string, fullName: string, locale: string): Promise<UserRow> {
  const db = getDb();
  const existing = db.prepare("SELECT id FROM users WHERE telegram_id = ?").get(telegramId) as { id: string } | undefined;
  if (existing) return findUserById(existing.id)!;

  // Telegram gives no e-mail: use a reserved, undeliverable address and a random password.
  const user = await createUser({
    email: `tg${telegramId}@telegram.invalid`,
    fullName,
    password: randomBytes(32).toString("base64url"),
    role: "student",
    locale,
  });
  db.prepare("UPDATE users SET telegram_id = ?, email_verified = 1 WHERE id = ?").run(telegramId, user.id);
  return findUserById(user.id)!;
}
