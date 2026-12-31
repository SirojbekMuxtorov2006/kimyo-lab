import fs from "node:fs";
import path from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { z } from "zod";
import { findCourse } from "@/data/courses";
import { MAX_VIDEO_BYTES, type VideoLesson } from "@/lib/videos";
import type { UserRow } from "./auth";
import { getDb, newId, now } from "./db";

export const videoMetaSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().max(1000).default(""),
  subject: z.enum(["physics", "chemistry", "biology"]),
  grade: z.number().int().min(5).max(11),
  course: z.string().max(80).refine((slug) => Boolean(findCourse(slug))).nullable().default(null),
  duration: z.number().int().min(0).max(24 * 3600).default(0),
});
export type VideoMeta = z.output<typeof videoMetaSchema>;

interface VideoRow {
  id: string;
  owner_id: string;
  title: string;
  description: string;
  subject: VideoLesson["subject"];
  grade: number;
  course: string | null;
  mime: string;
  size: number;
  duration: number;
  published: number;
  created_at: string;
  teacher: string;
}
type Viewer = Pick<UserRow, "id" | "role"> | null;

const dir = () => process.env.VIDEO_DIR ?? path.join(/* turbopackIgnore: true */ process.cwd(), "data", "videos");
export const videoPath = (id: string) => path.join(/* turbopackIgnore: true */ dir(), id);

/** Everyone sees published videos; before that only the owner, the owner's own classes and admins do. */
const VISIBLE = `(v.published = 1 OR ? = 'admin' OR v.owner_id = ? OR EXISTS (
  SELECT 1 FROM classes c JOIN class_members m ON m.class_id = c.id WHERE c.teacher_id = v.owner_id AND m.student_id = ?))`;
const seenBy = (viewer: Viewer) => [viewer?.role ?? "", viewer?.id ?? "", viewer?.id ?? ""];
const SELECT = "SELECT v.*, u.full_name AS teacher FROM videos v JOIN users u ON u.id = v.owner_id WHERE ";

export function listVideos(viewer: Viewer): VideoLesson[] {
  const rows = getDb().prepare(`${SELECT}${VISIBLE} ORDER BY v.created_at DESC LIMIT 500`).all(...seenBy(viewer)) as unknown as VideoRow[];
  return rows.map((v) => ({
    id: v.id, title: v.title, description: v.description, subject: v.subject, grade: v.grade, course: v.course, size: v.size,
    duration: v.duration, published: v.published === 1, createdAt: v.created_at, teacher: v.teacher, mine: v.owner_id === viewer?.id,
  }));
}

export const findVideo = (id: string, viewer: Viewer) =>
  getDb().prepare(`${SELECT}v.id = ? AND ${VISIBLE}`).get(id, ...seenBy(viewer)) as unknown as VideoRow | undefined;

export const countVideos = (ownerId: string) =>
  (getDb().prepare("SELECT COUNT(*) AS n FROM videos WHERE owner_id = ?").get(ownerId) as { n: number }).n;

/** The type comes from the file's own first bytes, never from what the uploader claims. */
export function sniffVideo(head: Uint8Array): "video/mp4" | "video/webm" | null {
  const b = Buffer.from(head);
  if (b.length >= 12 && b.toString("latin1", 4, 8) === "ftyp") return "video/mp4";
  if (b.length >= 4 && b.readUInt32BE(0) === 0x1a45dfa3) return "video/webm";
  return null;
}

export class UploadError extends Error {
  constructor(public reason: "too_large" | "bad_type" | "no_space" | "incomplete") {
    super(reason);
  }
}

/** Streams the body to disk without holding it in memory, then records the video. */
export async function saveVideo(owner: Pick<UserRow, "id" | "role">, meta: VideoMeta, body: ReadableStream<Uint8Array>, expected: number): Promise<string> {
  if (expected > MAX_VIDEO_BYTES) throw new UploadError("too_large");
  fs.mkdirSync(dir(), { recursive: true });
  const disk = fs.statfsSync(dir());
  if (disk.bavail * disk.bsize < expected + 500 * 1024 * 1024) throw new UploadError("no_space");

  const id = newId();
  const part = `${videoPath(id)}.part`;
  let size = 0;
  let head = Buffer.alloc(0);
  let mime: ReturnType<typeof sniffVideo> = null;
  const check = new Transform({
    transform(chunk: Buffer, _encoding, done) {
      size += chunk.length;
      if (size > MAX_VIDEO_BYTES) return done(new UploadError("too_large"));
      if (!mime) {
        head = Buffer.concat([head, chunk.subarray(0, 12)]);
        if (head.length >= 12 && !(mime = sniffVideo(head))) return done(new UploadError("bad_type"));
      }
      done(null, chunk);
    },
  });
  try {
    await pipeline(Readable.fromWeb(body as Parameters<typeof Readable.fromWeb>[0]), check, fs.createWriteStream(part));
    if (!mime) throw new UploadError("bad_type");
    if (size !== expected) throw new UploadError("incomplete");
    fs.renameSync(part, videoPath(id));
    getDb()
      .prepare("INSERT INTO videos (id, owner_id, title, description, subject, grade, course, mime, size, duration, published, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)")
      .run(id, owner.id, meta.title, meta.description, meta.subject, meta.grade, meta.course, mime, size, meta.duration, owner.role === "admin" ? 1 : 0, now());
    return id;
  } catch (error) {
    fs.rmSync(part, { force: true });
    fs.rmSync(videoPath(id), { force: true });
    throw error;
  }
}

export function deleteVideo(id: string) {
  getDb().prepare("DELETE FROM videos WHERE id = ?").run(id);
  fs.rmSync(videoPath(id), { force: true });
}

/** Rows go with the account through the foreign key; the files have to be removed by hand. */
export function deleteVideoFilesOf(ownerId: string) {
  const rows = getDb().prepare("SELECT id FROM videos WHERE owner_id = ?").all(ownerId) as { id: string }[];
  for (const { id } of rows) fs.rmSync(videoPath(id), { force: true });
}

export const setPublished = (id: string, published: boolean) =>
  void getDb().prepare("UPDATE videos SET published = ? WHERE id = ?").run(published ? 1 : 0, id);

/** Parses one `bytes=` range; null means "send it all", "invalid" means 416. */
export function parseRange(header: string | null, size: number): { start: number; end: number } | null | "invalid" {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header ?? "");
  if (!m || (!m[1] && !m[2])) return null;
  const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
  const end = m[1] && m[2] ? Math.min(size - 1, Number(m[2])) : size - 1;
  return start >= size || start > end ? "invalid" : { start, end };
}
