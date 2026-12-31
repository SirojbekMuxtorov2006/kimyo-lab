import { getDb, newId, now } from "../src/server/db";

/**
 * Deterministic Phase 0 seed script.
 * Safe to run multiple times (`npx tsx prisma/seed.ts` or imported in tests).
 */
export function seedPhase0() {
  const db = getDb();
  const ts = now();

  // Seed pilot school in Samarkand
  const existingSchool = db.prepare("SELECT id FROM schools WHERE id = ?").get("school-samarkand-pilot");
  if (!existingSchool) {
    db.prepare(
      `INSERT INTO schools (id, name, region, district, type, plan, pilot_ends_at, created_at)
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
  }

  // Seed core curriculum topics (uz / ru / en)
  const topics = [
    { id: "topic-atomic", slug: "atomic-structure", uz: "Atom tuzilishi va davriy qonun", ru: "Строение атома и периодический закон", en: "Atomic Structure & Periodic Law", grade: 7 },
    { id: "topic-bonding", slug: "chemical-bonding", uz: "Kimyoviy bog‘lanish va valentlik", ru: "Химическая связь и валентность", en: "Chemical Bonding & Valence", grade: 8 },
    { id: "topic-reactions", slug: "inorganic-reactions", uz: "Anorganik reaksiyalar va stexiometriya", ru: "Неорганические реакции и стехиометрия", en: "Inorganic Reactions & Stoichiometry", grade: 8 },
    { id: "topic-solutions", slug: "solutions-electrolytes", uz: "Eritmalar va elektrolitik dissotsiatsiya", ru: "Растворы и электролитическая диссоциация", en: "Solutions & Electrolytic Dissociation", grade: 9 },
    { id: "topic-organic", slug: "organic-chemistry", uz: "Organik birikmalar kimyosi", ru: "Химия органических соединений", en: "Organic Chemistry", grade: 10 },
  ];

  const upsertTopic = db.prepare(
    `INSERT OR IGNORE INTO topics (id, slug, title_uz, title_ru, title_en, grade, parent_id)
     VALUES (?, ?, ?, ?, ?, ?, NULL)`
  );
  for (const t of topics) {
    upsertTopic.run(t.id, t.slug, t.uz, t.ru, t.en, t.grade);
  }

  // Seed a system startup event if none exist
  const evCount = (db.prepare("SELECT COUNT(*) AS c FROM events").get() as { c: number }).c;
  if (evCount === 0) {
    db.prepare(`INSERT INTO events (id, user_id, type, payload, created_at) VALUES (?, NULL, ?, ?, ?)`).run(
      newId(),
      "platform_boot",
      JSON.stringify({ phase: 0, region: "Samarqand, O‘zbekiston" }),
      ts
    );
  }
}

if (typeof require !== "undefined" && require.main === module) {
  seedPhase0();
  console.log("[seed] Phase 0 seed completed successfully.");
}
