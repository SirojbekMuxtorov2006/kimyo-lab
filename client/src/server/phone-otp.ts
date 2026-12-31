import { randomInt } from "node:crypto";
import { getDb, now } from "./db";
import { botApi, findOrCreateTelegramUser, safeEqual, sha256 } from "./telegram";

/**
 * Phone sign-in with a one-time code delivered by the project's Telegram bot.
 *
 * A bot cannot write to a phone number, so the person first shares their own
 * contact with the bot once. Telegram vouches that the number is theirs.
 */

export const OTP_TTL_MS = 5 * 60_000;
export const OTP_MAX_ATTEMPTS = 5;

/** Digits only, with the Uzbek country code added to a bare local number. */
export function normalizePhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  const full = digits.length === 9 ? `998${digits}` : digits;
  return full.length >= 10 && full.length <= 15 ? full : null;
}

export function saveContact(telegramId: string, phone: string, fullName: string, locale: string) {
  const db = getDb();
  // a number belongs to whoever proved it last
  db.prepare("DELETE FROM telegram_contacts WHERE phone = ? OR telegram_id = ?").run(phone, telegramId);
  db.prepare("INSERT INTO telegram_contacts (telegram_id, phone, full_name, locale, updated_at) VALUES (?, ?, ?, ?, ?)").run(
    telegramId,
    phone,
    fullName,
    locale,
    now()
  );
}

const OTP_TEXT = {
  uz: (code: string) => `Fanxona kirish kodi: ${code}\n\nKod 5 daqiqa ishlaydi. Uni hech kimga bermang. Kirishni o‘zingiz boshlamagan bo‘lsangiz, e’tibor bermang.`,
  ru: (code: string) => `Код входа Fanxona: ${code}\n\nДействует 5 минут. Никому его не сообщайте. Если вход начали не вы, просто проигнорируйте.`,
  en: (code: string) => `Fanxona sign-in code: ${code}\n\nValid for 5 minutes. Never share it. If you did not ask for it, ignore this message.`,
};

/** Sends a new code if the number is known. The caller must not reveal which it was. */
export function sendOtp(phone: string) {
  const db = getDb();
  const contact = db.prepare("SELECT telegram_id AS telegramId, locale FROM telegram_contacts WHERE phone = ?").get(phone) as
    | { telegramId: string; locale: string }
    | undefined;
  db.prepare("DELETE FROM phone_otps WHERE expires_at <= ?").run(now());
  if (!contact) return;
  const code = String(randomInt(100_000, 1_000_000));
  db.prepare("INSERT OR REPLACE INTO phone_otps (phone, code_hash, attempts, expires_at) VALUES (?, ?, 0, ?)").run(
    phone,
    sha256(`${phone}:${code}`),
    new Date(Date.now() + OTP_TTL_MS).toISOString()
  );
  const text = OTP_TEXT[contact.locale as keyof typeof OTP_TEXT] ?? OTP_TEXT.uz;
  // not awaited, so the response time is the same for known and unknown numbers
  void botApi("sendMessage", { chat_id: contact.telegramId, text: text(code) }).catch(() => console.error("[otp] send failed"));
}

/** Returns the signed-in user, or null. A code works once and survives only a few wrong tries. */
export async function verifyOtp(phone: string, code: string) {
  const db = getDb();
  const row = db
    .prepare("UPDATE phone_otps SET attempts = attempts + 1 WHERE phone = ? AND expires_at > ? RETURNING code_hash AS hash, attempts")
    .get(phone, now()) as { hash: string; attempts: number } | undefined;
  if (!row) return null;
  const right = row.attempts <= OTP_MAX_ATTEMPTS && safeEqual(sha256(`${phone}:${code}`), row.hash);
  if (!right) {
    if (row.attempts >= OTP_MAX_ATTEMPTS) db.prepare("DELETE FROM phone_otps WHERE phone = ?").run(phone);
    return null;
  }
  if (db.prepare("DELETE FROM phone_otps WHERE phone = ? AND code_hash = ?").run(phone, row.hash).changes !== 1) return null;
  const contact = db
    .prepare("SELECT telegram_id AS telegramId, full_name AS fullName, locale FROM telegram_contacts WHERE phone = ?")
    .get(phone) as { telegramId: string; fullName: string; locale: string } | undefined;
  if (!contact) return null;
  const user = await findOrCreateTelegramUser(contact.telegramId, contact.fullName, contact.locale);
  db.prepare("UPDATE users SET phone = ? WHERE id = ? AND phone IS NULL").run(`+${phone}`, user.id);
  return user;
}
