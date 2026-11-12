import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { getDb, newId, now } from "./db";

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number,
  options: { N: number; r: number; p: number; maxmem: number }
) => Promise<Buffer>;

export const SESSION_COOKIE = "molarya_session";
const SESSION_DAYS_REMEMBER = 30;
const SESSION_HOURS_SHORT = 12;
const SCRYPT = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export type Role = "student" | "teacher" | "admin";

export interface UserRow {
  id: string;
  email: string;
  full_name: string;
  role: Role;
  password_hash: string;
  email_verified: number;
  locale: string;
  created_at: string;
  updated_at: string;
}

export interface PublicUser {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  emailVerified: boolean;
  locale: string;
  createdAt: string;
}

export function toPublicUser(u: UserRow): PublicUser {
  return {
    id: u.id,
    email: u.email,
    fullName: u.full_name,
    role: u.role,
    emailVerified: u.email_verified === 1,
    locale: u.locale,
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
  role: "student" | "teacher";
  locale: string;
}): Promise<UserRow> {
  const id = newId();
  const ts = now();
  const email = input.email.trim().toLowerCase();
  const role: Role = adminEmails().includes(email) ? "admin" : input.role;
  const passwordHash = await hashPassword(input.password);
  getDb()
    .prepare(
      `INSERT INTO users (id, email, full_name, role, password_hash, email_verified, locale, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?)`
    )
    .run(id, email, input.fullName.trim(), role, passwordHash, input.locale, ts, ts);
  return findUserById(id)!;
}

/* ───────────── sessions ───────────── */

export async function createSession(
  userId: string,
  opts: { remember: boolean; userAgent?: string | null; ip?: string | null }
) {
  const token = randomToken();
  const ms = opts.remember ? SESSION_DAYS_REMEMBER * 86_400_000 : SESSION_HOURS_SHORT * 3_600_000;
  const expires = new Date(Date.now() + ms);
  getDb()
    .prepare("INSERT INTO sessions (id, user_id, expires_at, created_at, user_agent, ip) VALUES (?, ?, ?, ?, ?, ?)")
    .run(sha256(token), userId, expires.toISOString(), now(), opts.userAgent?.slice(0, 300) ?? null, opts.ip ?? null);

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(opts.remember ? { expires } : {}),
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) getDb().prepare("DELETE FROM sessions WHERE id = ?").run(sha256(token));
  jar.delete(SESSION_COOKIE);
}

export function destroyAllSessions(userId: string) {
  getDb().prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
}

/** Returns the signed-in user for the current request, or null. */
export async function getCurrentUser(): Promise<UserRow | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.*, s.expires_at AS session_expires FROM sessions s
       JOIN users u ON u.id = s.user_id WHERE s.id = ?`
    )
    .get(sha256(token)) as (UserRow & { session_expires: string }) | undefined;
  if (!row) return null;
  if (new Date(row.session_expires).getTime() < Date.now()) {
    db.prepare("DELETE FROM sessions WHERE id = ?").run(sha256(token));
    return null;
  }
  return row;
}

/* ───────────── one-time email tokens ───────────── */

export function issueToken(userId: string, purpose: "verify_email" | "reset_password"): string {
  const db = getDb();
  const token = randomToken();
  const hours = purpose === "verify_email" ? 48 : 1;
  // Invalidate previous unused tokens of the same purpose.
  db.prepare("UPDATE auth_tokens SET used_at = ? WHERE user_id = ? AND purpose = ? AND used_at IS NULL").run(
    now(),
    userId,
    purpose
  );
  db.prepare("INSERT INTO auth_tokens (id, user_id, purpose, expires_at, created_at) VALUES (?, ?, ?, ?, ?)").run(
    sha256(token),
    userId,
    purpose,
    new Date(Date.now() + hours * 3_600_000).toISOString(),
    now()
  );
  return token;
}

/** Validates and consumes a token. Returns the user id or null. */
export function consumeToken(token: string, purpose: "verify_email" | "reset_password"): string | null {
  const db = getDb();
  const row = db
    .prepare("SELECT user_id, expires_at, used_at FROM auth_tokens WHERE id = ? AND purpose = ?")
    .get(sha256(token), purpose) as { user_id: string; expires_at: string; used_at: string | null } | undefined;
  if (!row || row.used_at || new Date(row.expires_at).getTime() < Date.now()) return null;
  db.prepare("UPDATE auth_tokens SET used_at = ? WHERE id = ?").run(now(), sha256(token));
  return row.user_id;
}

export function purgeExpired() {
  const db = getDb();
  const ts = now();
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(ts);
  db.prepare("DELETE FROM auth_tokens WHERE expires_at < ?").run(ts);
}
