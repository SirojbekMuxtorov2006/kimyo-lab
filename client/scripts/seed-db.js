const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

const dbPath = process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "kimyolab.db");
if (dbPath !== ":memory:") {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
}

const db = new DatabaseSync(dbPath);
db.exec(`
  CREATE TABLE IF NOT EXISTS schools (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    region TEXT NOT NULL,
    district TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'general',
    plan TEXT NOT NULL DEFAULT 'free',
    pilot_ends_at TEXT,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS topics (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title_uz TEXT NOT NULL,
    title_ru TEXT NOT NULL,
    title_en TEXT NOT NULL,
    grade INTEGER NOT NULL,
    parent_id TEXT REFERENCES topics(id) ON DELETE SET NULL
  );
  CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    type TEXT NOT NULL,
    payload TEXT,
    created_at TEXT NOT NULL
  );
`);

const ts = new Date().toISOString();

db.prepare(
  `INSERT OR IGNORE INTO schools (id, name, region, district, type, plan, pilot_ends_at, created_at)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
).run(
  "school-samarkand-pilot",
  "Samarqand shahar 1-IDUM (Pilot maktab)",
  "Samarqand",
  "Samarqand shahri",
  "idum",
  "school",
  "2027-03-01T00:00:00.000Z",
  ts
);

const topics = [
  ["topic-atomic", "atomic-structure", "Atom tuzilishi va davriy qonun", "Строение атома и периодический закон", "Atomic Structure & Periodic Law", 7],
  ["topic-bonding", "chemical-bonding", "Kimyoviy bog‘lanish va valentlik", "Химическая связь и валентность", "Chemical Bonding & Valence", 8],
  ["topic-reactions", "inorganic-reactions", "Anorganik reaksiyalar va stexiometriya", "Неорганические реакции и стехиометрия", "Inorganic Reactions & Stoichiometry", 8],
  ["topic-solutions", "solutions-electrolytes", "Eritmalar va elektrolitik dissotsiatsiya", "Растворы и электролитическая диссоциация", "Solutions & Electrolytic Dissociation", 9],
  ["topic-organic", "organic-chemistry", "Organik birikmalar kimyosi", "Химия органических соединений", "Organic Chemistry", 10],
];

const insertTopic = db.prepare(
  `INSERT OR IGNORE INTO topics (id, slug, title_uz, title_ru, title_en, grade, parent_id)
   VALUES (?, ?, ?, ?, ?, ?, NULL)`
);
for (const row of topics) {
  insertTopic.run(...row);
}

const evCount = db.prepare("SELECT COUNT(*) AS c FROM events").get().c;
if (evCount === 0) {
  db.prepare(`INSERT INTO events (id, user_id, type, payload, created_at) VALUES (?, NULL, ?, ?, ?)`).run(
    crypto.randomUUID(),
    "platform_boot",
    JSON.stringify({ phase: 0, region: "Samarqand, O‘zbekiston" }),
    ts
  );
}

console.log("[db:seed] Seeded Samarkand pilot school + 5 trilingual chemistry topics into", dbPath);
