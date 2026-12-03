import fs from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { getDb, newId, now, USER_ROLES } from "../src/server/db";
import {
  getLeaderboard,
  getPublicPlatformMetrics,
  resolveLeague,
  TRACKED_EVENT_TYPES,
  trackEvent,
} from "../src/server/analytics";
import { seedPhase0 } from "../prisma/seed";
import { siteConfig } from "../src/lib/constants/site";

function collectLeafKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const nextKey = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...collectLeafKeys(v as Record<string, unknown>, nextKey));
    } else {
      keys.push(nextKey);
    }
  }
  return keys.sort();
}

describe("Phase 0 — Database, Roles, Real Analytics, Seed & i18n", () => {
  beforeEach(() => {
    process.env.DATABASE_PATH = ":memory:";
    // Force fresh in-memory DB per test by clearing singleton
    delete (globalThis as { __kimyolabDb?: unknown }).__kimyolabDb;
    delete (globalThis as { __kimyolabPath?: unknown }).__kimyolabPath;
  });

  it("supports all 7 startup roles in users table", () => {
    expect(USER_ROLES).toEqual([
      "student",
      "parent",
      "teacher",
      "tutor",
      "school_admin",
      "district_admin",
      "admin",
    ]);

    const db = getDb();
    const ts = now();
    for (const role of USER_ROLES) {
      db.prepare(
        `INSERT INTO users (id, email, full_name, role, password_hash, locale, region, referral_code, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, 'uz', 'Samarqand', ?, ?, ?)`
      ).run(newId(), `${role}@kimyolab.uz`, `Test ${role}`, role, "scrypt$test$hash", `REF_${role}`, ts, ts);
    }

    const count = (db.prepare("SELECT COUNT(*) AS c FROM users").get() as { c: number }).c;
    expect(count).toBe(7);

    // Invalid role must be rejected by SQLite CHECK constraint
    expect(() =>
      db
        .prepare(
          `INSERT INTO users (id, email, full_name, role, password_hash, locale, created_at, updated_at)
           VALUES (?, 'bad@kimyolab.uz', 'Bad', 'super_hacker', 'hash', 'uz', ?, ?)`
        )
        .run(newId(), ts, ts)
    ).toThrow();
  });

  it("tracks core analytics events and computes real pilot metrics (< 100 users => isPilot = true)", () => {
    const initial = getPublicPlatformMetrics();
    expect(initial.usersCount).toBe(0);
    expect(initial.experimentsCount).toBe(0);
    expect(initial.quizzesAndAiCount).toBe(0);
    expect(initial.isPilot).toBe(true);

    const db = getDb();
    const userId = newId();
    const ts = now();
    db.prepare(
      `INSERT INTO users (id, email, full_name, role, password_hash, locale, region, created_at, updated_at)
       VALUES (?, 'azizbek@kimyolab.uz', 'Azizbek Karimov', 'student', 'hash', 'uz', 'Samarqand', ?, ?)`
    ).run(userId, ts, ts);

    for (const type of TRACKED_EVENT_TYPES) {
      const eventId = trackEvent(userId, type, { source: "phase0-test" });
      expect(eventId).toBeTruthy();
    }

    const updated = getPublicPlatformMetrics();
    expect(updated.usersCount).toBe(1);
    expect(updated.experimentsCount).toBe(2); // lab_start + lab_complete
    expect(updated.quizzesAndAiCount).toBe(2); // quiz_submit + ai_question
    expect(updated.totalEventsCount).toBe(TRACKED_EVENT_TYPES.length);
    expect(updated.isPilot).toBe(true);
  });

  it("computes leaderboard XP, league tiers, and regional filtering", () => {
    const db = getDb();
    const ts = now();
    const u1 = newId();
    const u2 = newId();

    db.prepare(
      `INSERT INTO users (id, email, full_name, role, password_hash, locale, region, grade, created_at, updated_at)
       VALUES (?, 'samarqand@kimyolab.uz', 'Dilnoza', 'student', 'hash', 'uz', 'Samarqand', '10-sinf', ?, ?)`
    ).run(u1, ts, ts);
    db.prepare(
      `INSERT INTO users (id, email, full_name, role, password_hash, locale, region, grade, created_at, updated_at)
       VALUES (?, 'toshkent@kimyolab.uz', 'Jasur', 'student', 'hash', 'uz', 'Toshkent', '11-sinf', ?, ?)`
    ).run(u2, ts, ts);

    db.prepare(`INSERT INTO xp_events (id, user_id, source, points, created_at) VALUES (?, ?, 'daily', 1300, ?)`).run(
      newId(),
      u1,
      ts
    );

    const all = getLeaderboard();
    expect(all).toHaveLength(2);
    expect(all[0].userId).toBe(u1);
    expect(all[0].league).toBe("gold");
    expect(all[1].league).toBe("bronze");

    const samarkandOnly = getLeaderboard({ region: "samarqand" });
    expect(samarkandOnly).toHaveLength(1);
    expect(samarkandOnly[0].fullName).toBe("Dilnoza");

    expect(resolveLeague(100)).toBe("bronze");
    expect(resolveLeague(500)).toBe("silver");
    expect(resolveLeague(1500)).toBe("gold");
    expect(resolveLeague(3000)).toBe("diamond");
    expect(resolveLeague(6000)).toBe("master");
  });

  it("runs Phase 0 seed idempotently", () => {
    seedPhase0();
    seedPhase0(); // second run must not duplicate rows
    const db = getDb();
    const schools = (db.prepare("SELECT COUNT(*) AS c FROM schools").get() as { c: number }).c;
    const topics = (db.prepare("SELECT COUNT(*) AS c FROM topics").get() as { c: number }).c;
    expect(schools).toBe(1);
    expect(topics).toBe(5);
  });

  it("keeps uz, ru, and en translation keys aligned and sets location to Samarkand", () => {
    expect(siteConfig.location).toContain("Samarqand");

    const messagesDir = path.join(process.cwd(), "messages");
    const uz = JSON.parse(fs.readFileSync(path.join(messagesDir, "uz.json"), "utf8")) as Record<string, unknown>;
    const ru = JSON.parse(fs.readFileSync(path.join(messagesDir, "ru.json"), "utf8")) as Record<string, unknown>;
    const en = JSON.parse(fs.readFileSync(path.join(messagesDir, "en.json"), "utf8")) as Record<string, unknown>;

    const phase0Namespaces = [
      "HeaderV2",
      "FooterV2",
      "MobileNav",
      "HeroV2",
      "DashboardMenu",
      "HomeV2",
      "Leaderboard",
      "ProfilePage",
      "SettingsPage",
      "SecondaryPages",
    ];

    for (const ns of phase0Namespaces) {
      const uzKeys = collectLeafKeys(uz[ns] as Record<string, unknown>);
      const ruKeys = collectLeafKeys(ru[ns] as Record<string, unknown>);
      const enKeys = collectLeafKeys(en[ns] as Record<string, unknown>);
      expect(ruKeys, `Mismatch in ru.${ns}`).toEqual(uzKeys);
      expect(enKeys, `Mismatch in en.${ns}`).toEqual(uzKeys);
    }

    expect((uz.FooterV2 as { location: string }).location).toBe("Samarqand, O‘zbekiston");
    expect((ru.FooterV2 as { location: string }).location).toBe("Самарканд, Узбекистан");
    expect((en.FooterV2 as { location: string }).location).toBe("Samarkand, Uzbekistan");
  });
});
