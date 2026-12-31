import { getDb, newId, now } from "./db";

export const TRACKED_EVENT_TYPES = [
  "user_register",
  "user_login",
  "lab_start",
  "lab_complete",
  "quiz_submit",
  "ai_question",
  "payment_initiated",
  "content_share",
  "platform_boot",
] as const;

export type TrackedEventType = (typeof TRACKED_EVENT_TYPES)[number];

/**
 * Core server-side analytics event recorder.
 * Writes into the indexed `events` table without throwing into request handlers.
 */
export function trackEvent(
  userId: string | null | undefined,
  type: TrackedEventType | (string & {}),
  payload?: Record<string, unknown>
): string | null {
  try {
    const id = newId();
    getDb()
      .prepare(`INSERT INTO events (id, user_id, type, payload, created_at) VALUES (?, ?, ?, ?, ?)`)
      .run(id, userId ?? null, type, payload ? JSON.stringify(payload) : null, now());
    return id;
  } catch (err) {
    console.error("[analytics] Failed to record event:", type, err);
    return null;
  }
}

export interface PublicPlatformMetrics {
  usersCount: number;
  experimentsCount: number;
  quizzesAndAiCount: number;
  totalEventsCount: number;
  isPilot: boolean;
}

/**
 * Queries real platform numbers from `users`, `events`, `lab_results`, and `quiz_results`.
 * `isPilot` is true whenever `usersCount < 100`.
 */
export function getPublicPlatformMetrics(): PublicPlatformMetrics {
  const db = getDb();

  const usersCount = (db.prepare("SELECT COUNT(*) AS c FROM users").get() as { c: number }).c;
  const labResultsCount = (db.prepare("SELECT COUNT(*) AS c FROM lab_results").get() as { c: number }).c;
  const labEventsCount = (
    db
      .prepare("SELECT COUNT(*) AS c FROM events WHERE type IN ('lab_start', 'lab_complete')")
      .get() as { c: number }
  ).c;
  const quizResultsCount = (db.prepare("SELECT COUNT(*) AS c FROM quiz_results").get() as { c: number }).c;
  const quizAndAiEventsCount = (
    db
      .prepare("SELECT COUNT(*) AS c FROM events WHERE type IN ('quiz_submit', 'ai_question')")
      .get() as { c: number }
  ).c;
  const totalEventsCount = (db.prepare("SELECT COUNT(*) AS c FROM events").get() as { c: number }).c;

  const experimentsCount = Math.max(labResultsCount, labEventsCount);
  const quizzesAndAiCount = Math.max(quizResultsCount, quizAndAiEventsCount);

  return {
    usersCount,
    experimentsCount,
    quizzesAndAiCount,
    totalEventsCount,
    isPilot: usersCount < 100,
  };
}

export type LeagueTier = "bronze" | "silver" | "gold" | "diamond" | "master";

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  fullName: string;
  role: string;
  region: string | null;
  grade: string | null;
  xp: number;
  experiments: number;
  quizzes: number;
  league: LeagueTier;
}

export function shortName(full: string) {
  const [first, last] = full.trim().split(/\s+/);
  return last ? `${first} ${last[0]}.` : first;
}

export function resolveLeague(xp: number): LeagueTier {
  if (xp >= 5000) return "master";
  if (xp >= 2500) return "diamond";
  if (xp >= 1200) return "gold";
  if (xp >= 400) return "silver";
  return "bronze";
}

export function getLeaderboard(opts?: { region?: string; limit?: number }): LeaderboardEntry[] {
  const db = getDb();
  const limit = Math.min(100, Math.max(1, opts?.limit ?? 50));
  const region = opts?.region?.trim();

  const rows = db
    .prepare(
      `SELECT
         u.id AS userId,
         u.full_name AS fullName,
         u.role AS role,
         u.region AS region,
         u.grade AS grade,
         COALESCE((SELECT SUM(points) FROM xp_events x WHERE x.user_id = u.id), 0) AS bonusXp,
         COALESCE((SELECT COUNT(*) FROM lab_results l WHERE l.user_id = u.id AND l.success = 1), 0) AS experiments,
         COALESCE((SELECT COUNT(*) FROM lab_journal j WHERE j.user_id = u.id), 0) AS reactions,
         COALESCE((SELECT COUNT(*) FROM quiz_results q WHERE q.user_id = u.id), 0) AS quizzes
       FROM users u
       WHERE (? IS NULL OR ? = '' OR LOWER(COALESCE(u.region, '')) = LOWER(?))
       LIMIT 200`
    )
    .all(region ?? null, region ?? null, region ?? null) as Array<{
    userId: string;
    fullName: string;
    role: string;
    region: string | null;
    grade: string | null;
    bonusXp: number;
    experiments: number;
    reactions: number;
    quizzes: number;
  }>;

  const computed = rows
    .map((r) => {
      const xp = Number(r.bonusXp) + Number(r.experiments) * 60 + Number(r.reactions) * 25 + Number(r.quizzes) * 40;
      return {
        userId: r.userId,
        fullName: shortName(r.fullName),
        role: r.role,
        region: r.region,
        grade: r.grade,
        xp,
        experiments: Number(r.experiments),
        quizzes: Number(r.quizzes),
        league: resolveLeague(xp),
      };
    })
    .sort((a, b) => b.xp - a.xp || b.experiments - a.experiments || a.fullName.localeCompare(b.fullName))
    .slice(0, limit);

  return computed.map((item, idx) => ({
    rank: idx + 1,
    ...item,
  }));
}
