import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { getDb, newId, now, USER_ROLES } from "./db";

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number,
  options: { N: number; r: number; p: number; maxmem: number }
) => Promise<Buffer>;

export const SESSION_COOKIE = "kimyolab_session";
const SESSION_DAYS_REMEMBER = 30;
const SESSION_HOURS_SHORT = 12;
const SCRYPT = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export type Role = (typeof USER_ROLES)[number];

/** Self-selectable roles during public registration. Privileged roles are assigned by admin/onboarding. */
export const PUBLIC_REGISTER_ROLES = ["student", "parent", "teacher", "tutor"] as const;
export type PublicRegisterRole = (typeof PUBLIC_REGISTER_ROLES)[number];

export interface UserRow {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  telegram_id: string | null;
  role: Role;
  grade: string | null;
  region: string | null;
  district: string | null;
  school_id: string | null;
  password_hash: string;
  email_verified: number;
  locale: string;
  avatar_url: string | null;
  referral_code: string | null;
  referred_by_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface PublicUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  role: Role;
  grade?: string | null;
  region?: string | null;
  district?: string | null;
  emailVerified: boolean;
  locale: string;
  referralCode?: string | null;
  passwordless: boolean;
  createdAt: string;
}

export function toPublicUser(u: UserRow): PublicUser {
  return {
    id: u.id,
    email: u.email,
    fullName: u.full_name,
    phone: u.phone ?? null,
    role: u.role,
    grade: u.grade ?? null,
    region: u.region ?? null,
    district: u.district ?? null,
    emailVerified: u.email_verified === 1,
    locale: u.locale,
    referralCode: u.referral_code ?? null,
    passwordless: isPasswordless(u),
    createdAt: u.created_at,
  };
}

/* ───────────── passwords ───────────── */

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scryptAsync(password.normalize("NFKC"), salt, 64, SCRYPT);
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algo, saltB64, keyB64] = stored.split("$");
  if (algo !== "scrypt" || !saltB64 || !keyB64) return false;
  const expected = Buffer.from(keyB64, "base64");
  const actual = await scryptAsync(password.normalize("NFKC"), Buffer.from(saltB64, "base64"), expected.length, SCRYPT);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/* ───────────── tokens ───────────── */

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
const randomToken = () => randomBytes(32).toString("base64url");
const randomReferralCode = () => randomBytes(4).toString("hex").toUpperCase();

/* ───────────── users ───────────── */

function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function findUserByEmail(email: string): UserRow | undefined {
  return getDb().prepare("SELECT * FROM users WHERE email = ?").get(email.trim()) as UserRow | undefined;
}

export function findUserById(id: string): UserRow | undefined {
  return getDb().prepare("SELECT * FROM users WHERE id = ?").get(id) as UserRow | undefined;
}

export async function createUser(input: {
  email: string;
  fullName: string;
  password: string;
  role: Role;
  locale: string;
  grade?: string | null;
  region?: string | null;
  district?: string | null;
  phone?: string | null;
}): Promise<UserRow> {
  const id = newId();
  const ts = now();
  const email = input.email.trim().toLowerCase();
  const role: Role = input.role;
  const passwordHash = await hashPassword(input.password);
  const referralCode = randomReferralCode();
  getDb()
    .prepare(
      `INSERT INTO users (
         id, email, full_name, phone, role, grade, region, district,
         password_hash, email_verified, locale, referral_code, created_at, updated_at
       )
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)`
    )
    .run(
      id,
      email,
      input.fullName.trim(),
      input.phone ?? null,
      role,
      input.grade ?? null,
      input.region ?? null,
      input.district ?? null,
      passwordHash,
      input.locale,
      referralCode,
      ts,
      ts
    );
  return findUserById(id)!;
}

/**
 * Grants the admin role to an ADMIN_EMAILS address. Call only after the person has
 * proven they own the mailbox, never at registration.
 */
export function promoteIfAdmin(userId: string) {
  const user = findUserById(userId);
  if (user && user.email_verified === 1 && adminEmails().includes(user.email.toLowerCase())) {
    getDb().prepare("UPDATE users SET role = 'admin', updated_at = ? WHERE id = ?").run(now(), userId);
  }
}

/** Telegram accounts have no e-mail and no password the person knows. */
export const isPasswordless = (u: UserRow) => u.email.endsWith("@telegram.invalid");

/* ───────────── sessions ───────────── */

export async function createSession(
  userId: string,
  opts: { remember: boolean; userAgent?: string | null; ip?: string | null }
) {
  const token = randomToken();
  const ms = opts.remember ? SESSION_DAYS_REMEMBER * 86_400_000 : SESSION_HOURS_SHORT * 3_600_000;
  const expiresAt = new Date(Date.now() + ms).toISOString();
  const db = getDb();
  const ts = now();

  // Prune expired sessions for this user to keep the sessions table lean
  db.prepare("DELETE FROM sessions WHERE user_id = ? AND expires_at <= ?").run(userId, ts);
  db.prepare("INSERT INTO sessions (id, user_id, expires_at, created_at, user_agent, ip) VALUES (?, ?, ?, ?, ?, ?)")
    .run(sha256(token), userId, expiresAt, ts, opts.userAgent ?? null, opts.ip ?? null);

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(opts.remember ? { expires: new Date(expiresAt) } : {}),
  });
}

export function destroyAllSessions(userId: string) {
  getDb().prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    getDb().prepare("DELETE FROM sessions WHERE id = ?").run(sha256(token));
  }
  jar.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<UserRow | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const row = getDb()
    .prepare(
      `SELECT u.* FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.id = ? AND s.expires_at > ?`
    )
    .get(sha256(token), now()) as UserRow | undefined;

  return row ?? null;
}

/* ───────────── one-time tokens (email verify & password reset) ───────────── */

export function issueToken(userId: string, purpose: "verify_email" | "reset_password"): string {
  const db = getDb();
  const token = randomToken();
  const ttlMs = purpose === "verify_email" ? 48 * 3_600_000 : 3_600_000;
  const expiresAt = new Date(Date.now() + ttlMs).toISOString();

  db.prepare("UPDATE auth_tokens SET used_at = ? WHERE user_id = ? AND purpose = ? AND used_at IS NULL").run(
    now(),
    userId,
    purpose
  );
  db.prepare("INSERT INTO auth_tokens (id, user_id, purpose, expires_at, created_at) VALUES (?, ?, ?, ?, ?)").run(
    sha256(token),
    userId,
    purpose,
    expiresAt,
    now()
  );
  return token;
}

export function consumeToken(token: string, purpose: "verify_email" | "reset_password"): string | null {
  const db = getDb();
  const ts = now();
  const row = db
    .prepare(
      `SELECT user_id FROM auth_tokens
       WHERE id = ? AND purpose = ? AND used_at IS NULL AND expires_at > ?`
    )
    .get(sha256(token), purpose, ts) as { user_id: string } | undefined;

  if (!row) return null;
  db.prepare("UPDATE auth_tokens SET used_at = ? WHERE id = ?").run(ts, sha256(token));
  return row.user_id;
}
