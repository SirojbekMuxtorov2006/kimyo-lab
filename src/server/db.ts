import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

/**
 * SQLite database (Node's built-in `node:sqlite`, no native dependency).
 * File location: `DATABASE_PATH` env or `./data/molarya.db`.
 * The schema is created/migrated automatically on first use.
 */

// Bump whenever the schema below changes. Every statement is idempotent
// (IF NOT EXISTS), so existing databases are brought up to date in place.
// v2: quiz_results
// v3: classes, class_members, assignments, error_notebook, xp_events, ai_conversations, ai_messages
const SCHEMA_VERSION = 3;

function migrate(db: DatabaseSync) {
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA busy_timeout = 5000;");

  const current = (db.prepare("PRAGMA user_version").get() as { user_version: number }).user_version;
  if (current >= SCHEMA_VERSION) return;

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id              TEXT PRIMARY KEY,
      email           TEXT NOT NULL UNIQUE COLLATE NOCASE,
      full_name       TEXT NOT NULL,
      role            TEXT NOT NULL CHECK (role IN ('student','teacher','admin')),
      password_hash   TEXT NOT NULL,
      email_verified  INTEGER NOT NULL DEFAULT 0,
      locale          TEXT NOT NULL DEFAULT 'uz',
      created_at      TEXT NOT NULL,
      updated_at      TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id          TEXT PRIMARY KEY,           -- sha256 of the cookie token
      user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at  TEXT NOT NULL,
      created_at  TEXT NOT NULL,
      user_agent  TEXT,
      ip          TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

    CREATE TABLE IF NOT EXISTS auth_tokens (
      id          TEXT PRIMARY KEY,           -- sha256 of the emailed token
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
  const file = process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "molarya.db");
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  migrate(db);
  return db;
}

// Reuse a single connection across hot reloads in development.
const globalForDb = globalThis as unknown as { __molaryaDb?: DatabaseSync; __molaryaSchema?: number };

export function getDb(): DatabaseSync {
  if (!globalForDb.__molaryaDb) globalForDb.__molaryaDb = open();
  // A hot reload can bring a newer schema than the cached connection was opened with.
  else if (globalForDb.__molaryaSchema !== SCHEMA_VERSION) migrate(globalForDb.__molaryaDb);
  globalForDb.__molaryaSchema = SCHEMA_VERSION;
  return globalForDb.__molaryaDb;
}

export const now = () => new Date().toISOString();
export const newId = () => crypto.randomUUID();
