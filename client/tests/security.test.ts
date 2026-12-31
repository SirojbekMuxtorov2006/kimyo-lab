import { describe, it, expect, vi } from "vitest";

process.env.DATABASE_PATH = ":memory:";
process.env.ADMIN_EMAILS = "boss@example.com";

const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { value: jar.get(name)! } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
    delete: (name: string) => void jar.delete(name),
  }),
}));

import { createSession, createUser, findUserById, promoteIfAdmin } from "../src/server/auth";
import { getDb } from "../src/server/db";
import { clientIp, exposeDevLinks, parseBody } from "../src/server/http";
import { shortName } from "../src/server/analytics";
import { GET as getClasses, POST as postClasses } from "../src/app/api/classes/route";
import { POST as postEvent } from "../src/app/api/events/route";
import { POST as postAi } from "../src/app/api/ai-tutor/route";
import { CATALOG } from "../src/lib/science/catalog";
import { PHYSICS } from "../src/components/science/physics-experiments";
import { BIOLOGY } from "../src/components/science/biology-experiments";
import { z } from "zod";

const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request("http://localhost/api/x", { method: "POST", headers, body: JSON.stringify(body) });

async function signIn(email: string, role: "student" | "teacher") {
  const user = await createUser({ email, fullName: `${role} ${email[0].toUpperCase()}familiya`, password: "password123", role, locale: "uz" });
  await createSession(user.id, { remember: false });
  return user;
}

describe("accounts", () => {
  it("never grants admin to an unverified address", async () => {
    const user = await createUser({ email: "boss@example.com", fullName: "Boss", password: "password123", role: "student", locale: "uz" });
    expect(user.role).toBe("student");
    promoteIfAdmin(user.id);
    expect(findUserById(user.id)!.role).toBe("student");
    getDb().prepare("UPDATE users SET email_verified = 1 WHERE id = ?").run(user.id);
    promoteIfAdmin(user.id);
    expect(findUserById(user.id)!.role).toBe("admin");
  });

  it("does not hand out reset links unless asked to", () => {
    expect(exposeDevLinks()).toBe(false);
  });
});

describe("request hardening", () => {
  it("ignores forged forwarding entries", () => {
    expect(clientIp(post({}, { "x-forwarded-for": "1.1.1.1, 9.9.9.9" }))).toBe("9.9.9.9");
  });
  it("rejects oversized bodies", async () => {
    const result = await parseBody(post({ a: "x".repeat(200_000) }), z.object({ a: z.string() }));
    expect(result.error?.status).toBe(413);
  });
  it("cannot be used to forge server analytics", async () => {
    expect((await postEvent(post({ type: "user_register" }))).status).toBe(422);
    expect((await postEvent(post({ type: "lab_start" }))).status).toBe(201);
  });
  it("shortens names on the public leaderboard", () => {
    expect(shortName("Ali Valiyev")).toBe("Ali V.");
    expect(shortName("Ali")).toBe("Ali");
  });
  it("never invents an AI answer without a key", async () => {
    delete process.env.GEMINI_API_KEY;
    const res = await postAi(post({ messages: [{ role: "user", content: "H2O?" }] }));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false, error: { code: "ai_unavailable" } });
  });
});

describe("assignments", () => {
  it("lists the same science experiments as the labs", () => {
    const refs = [...PHYSICS.map((e) => `physics:${e.id}`), ...BIOLOGY.map((e) => `biology:${e.id}`)];
    // the hand-built experiments stay assignable under the refs old assignments use
    for (const ref of refs) expect(CATALOG.map((c) => c.ref)).toContain(ref);
    for (const subject of ["Fizika", "Biologiya"]) expect(CATALOG.filter((c) => c.subject === subject)).toHaveLength(70);
    expect(CATALOG.filter((c) => c.ref.startsWith("chemistry-sim:"))).toHaveLength(70);
    for (const item of CATALOG.filter((c) => refs.includes(c.ref))) {
      const lab = item.subject === "Fizika" ? PHYSICS : BIOLOGY;
      expect(item.title).toBe(lab.find((e) => item.ref.endsWith(`:${e.id}`))!.title.uz);
    }
  });

  it("shows the teacher who finished, without e-mail addresses", async () => {
    await signIn("t@example.com", "teacher");
    const teacherCookie = new Map(jar);
    const cls = (await (await postClasses(post({ action: "create_class", name: "9-A", grade: "9-sinf" }))).json()).data;
    expect(cls.joinCode).toMatch(/^KIM-[A-Z2-9]{6}$/);
    await postClasses(post({ action: "create_assignment", classId: cls.id, title: "Mayatnik", type: "experiment", refId: "physics:pendulum" }));

    const student = await signIn("s@example.com", "student");
    await postClasses(post({ action: "join_class", joinCode: cls.joinCode }));
    const before = (await (await getClasses(new Request("http://localhost/api/classes"))).json()).data;
    expect(before.assignments[0]).toMatchObject({ done: null, href: "/virtual-lab/physics?exp=pendulum" });
    getDb()
      .prepare("INSERT INTO lab_results VALUES ('r1', ?, 'Fizika: Mayatnik', 'exam', 100, 1, 3, 3, 0, ?)")
      .run(student.id, new Date().toISOString());

    jar.clear();
    for (const [k, v] of teacherCookie) jar.set(k, v);
    const view = (await (await getClasses(new Request("http://localhost/api/classes"))).json()).data.classes[0];
    expect(view.assignments[0].done).toEqual([{ studentId: student.id, fullName: student.full_name, score: 100 }]);
    expect(JSON.stringify(view)).not.toContain("s@example.com");
  });
});
