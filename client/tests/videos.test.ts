import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";

process.env.DATABASE_PATH = ":memory:";
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "videos-"));
process.env.VIDEO_DIR = dir;

import { createUser } from "../src/server/auth";
import { getDb, newId, now } from "../src/server/db";
import { deleteVideo, deleteVideoFilesOf, findVideo, listVideos, parseRange, saveVideo, setPublished, videoMetaSchema } from "../src/server/videos";

const mp4 = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from("ftypisom"), Buffer.alloc(500, 7)]);
const body = (...chunks: Uint8Array[]) =>
  new ReadableStream<Uint8Array>({ start: (c) => (chunks.forEach((x) => c.enqueue(new Uint8Array(x))), c.close()) });
const make = (email: string, role: "student" | "teacher") => createUser({ email, fullName: "Test Odam", password: "password123", role, locale: "uz" });
const meta = videoMetaSchema.parse({ title: "Nyuton qonuni", subject: "physics", grade: 9 });

afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

describe("video lessons", () => {
  it("shows an unpublished video only to its owner, the owner's class and admins", async () => {
    const teacher = await make("t@example.com", "teacher");
    const pupil = await make("p@example.com", "student");
    const other = await make("o@example.com", "student");
    const admin = { id: "admin", role: "admin" as const };
    getDb().prepare("INSERT INTO classes (id, teacher_id, name, join_code, created_at) VALUES ('c', ?, '9-A', 'KIM-X', ?)").run(teacher.id, now());
    getDb().prepare("INSERT INTO class_members (id, class_id, student_id, joined_at) VALUES (?, 'c', ?, ?)").run(newId(), pupil.id, now());

    // the signature may arrive split over several chunks
    const id = await saveVideo(teacher, meta, body(mp4.subarray(0, 3), mp4.subarray(3)), mp4.length);
    expect(fs.readFileSync(path.join(dir, id)).equals(mp4)).toBe(true);
    for (const viewer of [teacher, pupil, admin]) expect(findVideo(id, viewer)?.title).toBe("Nyuton qonuni");
    for (const viewer of [other, null]) expect(findVideo(id, viewer)).toBeUndefined();

    setPublished(id, true);
    expect(listVideos(null)).toMatchObject([{ id, mine: false, published: true, teacher: "Test Odam" }]);
    deleteVideo(id);
    expect(listVideos(admin)).toEqual([]);

    await saveVideo(teacher, meta, body(mp4), mp4.length);
    deleteVideoFilesOf(teacher.id);
    expect(fs.readdirSync(dir)).toEqual([]);
  });

  it("rejects other files and cut-off uploads and leaves nothing behind", async () => {
    const owner = { id: "x", role: "teacher" as const };
    const html = Buffer.from("<html><script>alert(1)</script></html>");
    await expect(saveVideo(owner, meta, body(html), html.length)).rejects.toMatchObject({ reason: "bad_type" });
    await expect(saveVideo(owner, meta, body(mp4), mp4.length + 1)).rejects.toMatchObject({ reason: "incomplete" });
    await expect(saveVideo(owner, meta, body(mp4), 1e12)).rejects.toMatchObject({ reason: "too_large" });
    expect(fs.readdirSync(dir)).toEqual([]);
    expect(videoMetaSchema.safeParse({ title: "Dars", subject: "physics", grade: 9, course: "yoq" }).success).toBe(false);
  });

  it("reads byte ranges", () => {
    expect(parseRange(null, 100)).toBeNull();
    expect(parseRange("bytes=0-", 100)).toEqual({ start: 0, end: 99 });
    expect(parseRange("bytes=10-19", 100)).toEqual({ start: 10, end: 19 });
    expect(parseRange("bytes=-5", 100)).toEqual({ start: 95, end: 99 });
    expect(parseRange("bytes=100-", 100)).toBe("invalid");
    expect(parseRange("bytes=20-10", 100)).toBe("invalid");
  });
});
