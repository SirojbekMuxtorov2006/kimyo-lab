import { describe, it, expect } from "vitest";

process.env.DATABASE_PATH = ":memory:";

import { createUser } from "../src/server/auth";
import { canChooseRole, childrenOf, linkParent, makeParentCode, parentsOf, unlink } from "../src/server/family";

const make = (email: string, role: "student" | "parent") =>
  createUser({ email, fullName: "Test Odam", password: "password123", role, locale: "uz" });

describe("parent links", () => {
  it("works once, only with the newest code, and only the two sides can unlink", async () => {
    const child = await make("c@example.com", "student");
    const parent = await make("p@example.com", "parent");
    const other = await make("o@example.com", "parent");

    const old = makeParentCode(child.id).code;
    const { code } = makeParentCode(child.id);
    expect(linkParent(parent.id, old)).toBe(false);
    expect(linkParent(parent.id, code.toLowerCase())).toBe(true);
    expect(linkParent(other.id, code)).toBe(false);

    expect(childrenOf(parent.id).map((c) => c.id)).toEqual([child.id]);
    expect(childrenOf(other.id)).toEqual([]);

    const { linkId } = parentsOf(child.id)[0];
    expect(unlink(linkId, other.id)).toBe(false);
    expect(unlink(linkId, child.id)).toBe(true);
    expect(childrenOf(parent.id)).toEqual([]);
  });

  it("lets only an unused Telegram account change its role", async () => {
    const email = await make("e@example.com", "student");
    const telegram = await make("tg1@telegram.invalid", "student");
    expect(canChooseRole(email)).toBe(false);
    expect(canChooseRole(telegram)).toBe(true);
  });
});
