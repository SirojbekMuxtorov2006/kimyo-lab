import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

/**
 * SQLite database (Node's built-in `node:sqlite`, zero external runtime dependency,
 * kept in lockstep with `prisma/schema.prisma` for local/serverless execution).
 * File location: `DATABASE_PATH` env or `./data/kimyolab.db`.
 */

// v4: 7-role RBAC enum, extended user profile fields, events analytics table, schools & topics
const SCHEMA_VERSION = 8; // v5: telegram_logins, v6: parent links, v7: phone codes, v8: video lessons

export const USER_ROLES = [
  "student",
  "parent",
  "teacher",
  "tutor",
  "school_admin",
  "district_admin",
  "admin",
] as const;

const ROLE_CHECK_SQL = USER_ROLES.map((r) => `'${r}'`).join(",");

function migrateUsersTableToV4(db: DatabaseSync) {
  const tableSql = db
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'users'")
    .get() as { sql?: string } | undefined;

  if (!tableSql?.sql) return;
  if (tableSql.sql.includes("'district_admin'") && tableSql.sql.includes("referral_code")) return;

  db.exec("PRAGMA foreign_keys = OFF;");
  db.exec(`
    CREATE TABLE users_v4 (
      id              TEXT PRIMARY KEY,
      email           TEXT NOT NULL UNIQUE COLLATE NOCASE,
      full_name       TEXT NOT NULL,
      phone           TEXT,
      telegram_id     TEXT,
      role            TEXT NOT NULL CHECK (role IN (${ROLE_CHECK_SQL})),
      grade           TEXT,
      region          TEXT,
      district        TEXT,
      school_id       TEXT,
      password_hash   TEXT NOT NULL,
      email_verified  INTEGER NOT NULL DEFAULT 0,
      locale          TEXT NOT NULL DEFAULT 'uz',
      avatar_url      TEXT,
      referral_code   TEXT UNIQUE,
      referred_by_id  TEXT,
      created_at      TEXT NOT NULL,
      updated_at      TEXT NOT NULL
    );
    INSERT INTO users_v4 (id, email, full_name, role, password_hash, email_verified, locale, created_at, updated_at)
    SELECT id, email, full_name, role, password_hash, email_verified, locale, created_at, updated_at FROM users;
    DROP TABLE users;
    ALTER TABLE users_v4 RENAME TO users;
  `);
  db.exec("PRAGMA foreign_keys = ON;");
}

function migrate(db: DatabaseSync) {
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA busy_timeout = 5000;");

  const current = (db.prepare("PRAGMA user_version").get() as { user_version: number }).user_version;
  if (current >= SCHEMA_VERSION) return;

  if (current > 0 && current < 4) {
    migrateUsersTableToV4(db);
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS schools (
      id              TEXT PRIMARY KEY,
      name            TEXT NOT NULL,
      region          TEXT NOT NULL,
      district        TEXT NOT NULL,
      type            TEXT NOT NULL DEFAULT 'general',
      plan            TEXT NOT NULL DEFAULT 'free',
      pilot_ends_at   TEXT,
      created_at      TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id              TEXT PRIMARY KEY,
      email           TEXT NOT NULL UNIQUE COLLATE NOCASE,
      full_name       TEXT NOT NULL,
      phone           TEXT,
      telegram_id     TEXT,
      role            TEXT NOT NULL CHECK (role IN (${ROLE_CHECK_SQL})),
      grade           TEXT,
      region          TEXT,
      district        TEXT,
      school_id       TEXT REFERENCES schools(id) ON DELETE SET NULL,
      password_hash   TEXT NOT NULL,
      email_verified  INTEGER NOT NULL DEFAULT 0,
      locale          TEXT NOT NULL DEFAULT 'uz',
      avatar_url      TEXT,
      referral_code   TEXT UNIQUE,
      referred_by_id  TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_at      TEXT NOT NULL,
      updated_at      TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS telegram_logins (
      id            TEXT PRIMARY KEY,
      secret_hash   TEXT NOT NULL,
      code          TEXT NOT NULL,
      locale        TEXT NOT NULL DEFAULT 'uz',
      telegram_id   TEXT,
      full_name     TEXT,
      status        TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','rejected','used')),
      expires_at    TEXT NOT NULL,
      created_at    TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS parent_links (
      id          TEXT PRIMARY KEY,
      parent_id   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      student_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at  TEXT NOT NULL,
      UNIQUE(parent_id, student_id)
    );

    CREATE TABLE IF NOT EXISTS parent_codes (
      code_hash   TEXT PRIMARY KEY,
      student_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at  TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS telegram_contacts (
      telegram_id  TEXT PRIMARY KEY,
      phone        TEXT NOT NULL UNIQUE,
      full_name    TEXT NOT NULL,
      locale       TEXT NOT NULL DEFAULT 'uz',
      updated_at   TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS phone_otps (
      phone       TEXT PRIMARY KEY,
      code_hash   TEXT NOT NULL,
      attempts    INTEGER NOT NULL DEFAULT 0,
      expires_at  TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at  TEXT NOT NULL,
      created_at  TEXT NOT NULL,
      user_agent  TEXT,
      ip          TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

    CREATE TABLE IF NOT EXISTS auth_tokens (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      purpose     TEXT NOT NULL CHECK (purpose IN ('verify_email','reset_password')),
      expires_at  TEXT NOT NULL,
      used_at     TEXT,
      created_at  TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_tokens_user ON auth_tokens(user_id, purpose);

    CREATE TABLE IF NOT EXISTS contact_messages (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      email       TEXT NOT NULL,
      role        TEXT NOT NULL,
      message     TEXT NOT NULL,
      user_id     TEXT REFERENCES users(id) ON DELETE SET NULL,
      status      TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','read','archived')),
      created_at  TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id          TEXT PRIMARY KEY,
      email       TEXT NOT NULL UNIQUE COLLATE NOCASE,
      locale      TEXT NOT NULL DEFAULT 'uz',
      created_at  TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lab_journal (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      scenario    TEXT NOT NULL,
      equation    TEXT NOT NULL,
      created_at  TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_journal_user ON lab_journal(user_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS lab_results (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      scenario    TEXT NOT NULL,
      mode        TEXT NOT NULL,
      score       INTEGER,
      success     INTEGER NOT NULL,
      steps_done  INTEGER NOT NULL,
      steps_total INTEGER NOT NULL,
      mistakes    INTEGER NOT NULL,
      created_at  TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_results_user ON lab_results(user_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS quiz_results (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      quiz_id     TEXT NOT NULL,
      correct     INTEGER NOT NULL,
      total       INTEGER NOT NULL,
      score       INTEGER NOT NULL,
      created_at  TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_quiz_user ON quiz_results(user_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS email_outbox (
      id          TEXT PRIMARY KEY,
      to_email    TEXT NOT NULL,
      subject     TEXT NOT NULL,
      body        TEXT NOT NULL,
      created_at  TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS classes (
      id          TEXT PRIMARY KEY,
      teacher_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name        TEXT NOT NULL,
      grade       TEXT NOT NULL DEFAULT '9-sinf',
      join_code   TEXT NOT NULL UNIQUE COLLATE NOCASE,
      created_at  TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_classes_teacher ON classes(teacher_id);

    CREATE TABLE IF NOT EXISTS class_members (
      id          TEXT PRIMARY KEY,
      class_id    TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
      student_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      joined_at   TEXT NOT NULL,
      UNIQUE(class_id, student_id)
    );
    CREATE INDEX IF NOT EXISTS idx_class_members_student ON class_members(student_id);

    CREATE TABLE IF NOT EXISTS assignments (
      id          TEXT PRIMARY KEY,
      class_id    TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
      title       TEXT NOT NULL,
      type        TEXT NOT NULL CHECK (type IN ('experiment','quiz','course','dtm')),
      ref_id      TEXT NOT NULL,
      due_at      TEXT,
      created_at  TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_assignments_class ON assignments(class_id);

    CREATE TABLE IF NOT EXISTS error_notebook (
      id              TEXT PRIMARY KEY,
      user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      topic           TEXT NOT NULL,
      question        TEXT NOT NULL,
      wrong_answer    TEXT NOT NULL,
      correct_answer  TEXT NOT NULL,
      explanation     TEXT NOT NULL,
      mastered        INTEGER NOT NULL DEFAULT 0,
      created_at      TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_errors_user ON error_notebook(user_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS xp_events (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      source      TEXT NOT NULL,
      points      INTEGER NOT NULL,
      created_at  TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_xp_user ON xp_events(user_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS events (
      id          TEXT PRIMARY KEY,
      user_id     TEXT REFERENCES users(id) ON DELETE SET NULL,
      type        TEXT NOT NULL,
      payload     TEXT,
      created_at  TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_events_type_created ON events(type, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_events_user_created ON events(user_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS videos (
      id          TEXT PRIMARY KEY,
      owner_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title       TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      subject     TEXT NOT NULL CHECK (subject IN ('physics','chemistry','biology')),
      grade       INTEGER NOT NULL,
      course      TEXT,
      mime        TEXT NOT NULL,
      size        INTEGER NOT NULL,
      duration    INTEGER NOT NULL DEFAULT 0,
      published   INTEGER NOT NULL DEFAULT 0,
      created_at  TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_videos_owner ON videos(owner_id);

    CREATE TABLE IF NOT EXISTS subscriptions (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      plan        TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free','student_pro','teacher_pro','family','school','whitelabel')),
      status      TEXT NOT NULL DEFAULT 'active',
      starts_at   TEXT NOT NULL,
      ends_at     TEXT,
      provider    TEXT,
      amount      INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON subscriptions(user_id, status);

    CREATE TABLE IF NOT EXISTS payments (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      amount      INTEGER NOT NULL,
      provider    TEXT NOT NULL CHECK (provider IN ('click','payme','uzum','promo','referral')),
      status      TEXT NOT NULL DEFAULT 'pending',
      external_id TEXT UNIQUE,
      meta        TEXT,
      created_at  TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_payments_user ON payments(user_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS topics (
      id          TEXT PRIMARY KEY,
      slug        TEXT NOT NULL UNIQUE,
      title_uz    TEXT NOT NULL,
      title_ru    TEXT NOT NULL,
      title_en    TEXT NOT NULL,
      grade       INTEGER NOT NULL,
      parent_id   TEXT REFERENCES topics(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS ai_conversations (
      id          TEXT PRIMARY KEY,
      user_id     TEXT REFERENCES users(id) ON DELETE CASCADE,
      mode        TEXT NOT NULL DEFAULT 'tutor',
      title       TEXT NOT NULL,
      created_at  TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ai_messages (
      id              TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
      role            TEXT NOT NULL CHECK (role IN ('user','assistant')),
      content         TEXT NOT NULL,
      rating          INTEGER,
      created_at      TEXT NOT NULL
    );
  `);
  db.exec(`PRAGMA user_version = ${SCHEMA_VERSION};`);
}

function open(): DatabaseSync {
  const file = process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "kimyolab.db");
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  migrate(db);
  return db;
}

const globalForDb = globalThis as unknown as {
  __kimyolabDb?: DatabaseSync;
  __kimyolabSchema?: number;
  __kimyolabPath?: string;
};

export function getDb(): DatabaseSync {
  const targetPath = process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "kimyolab.db");
  if (!globalForDb.__kimyolabDb || globalForDb.__kimyolabPath !== targetPath) {
    globalForDb.__kimyolabDb = open();
    globalForDb.__kimyolabPath = targetPath;
  } else if (globalForDb.__kimyolabSchema !== SCHEMA_VERSION) {
    migrate(globalForDb.__kimyolabDb);
  }
  globalForDb.__kimyolabSchema = SCHEMA_VERSION;
  return globalForDb.__kimyolabDb;
}

export const now = () => new Date().toISOString();
export const newId = () => crypto.randomUUID();
