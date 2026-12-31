import { z } from "zod";
import { getCurrentUser } from "@/server/auth";
import { getDb, now } from "@/server/db";
import { canChooseRole, childrenOf, linkParent, makeParentCode, parentsOf, unlink, weekActivity } from "@/server/family";
import { fail, handler, ok, parseBody, rateLimit } from "@/server/http";

const postSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("make_code") }),
  z.object({ action: z.literal("link"), code: z.string().trim().min(6).max(20) }),
  z.object({ action: z.literal("unlink"), linkId: z.string().min(1).max(64) }),
  z.object({ action: z.literal("choose_role"), role: z.enum(["parent", "teacher"]) }),
]);

export const GET = handler(async () => {
  const user = await getCurrentUser();
  if (!user) return fail("unauthorized", 401);
  const data =
    user.role === "parent"
      ? { children: childrenOf(user.id) }
      : { parents: parentsOf(user.id), week: weekActivity(user.id), canChooseRole: canChooseRole(user) };
  return ok(data, { headers: { "Cache-Control": "no-store" } });
});

export const POST = handler(
  async (request) => {
    const user = await getCurrentUser();
    if (!user) return fail("unauthorized", 401);
    const { data, error } = await parseBody(request, postSchema);
    if (error) return error;

    if (data.action === "unlink") {
      return unlink(data.linkId, user.id) ? ok({ done: true }) : fail("not_found", 404);
    }
    if (data.action === "choose_role") {
      if (!canChooseRole(user)) return fail("forbidden", 403);
      getDb().prepare("UPDATE users SET role = ?, updated_at = ? WHERE id = ?").run(data.role, now(), user.id);
      return ok({ done: true });
    }
    if (data.action === "make_code") {
      if (user.role !== "student") return fail("forbidden", 403);
      return ok(makeParentCode(user.id));
    }
    if (user.role !== "parent") return fail("forbidden", 403);
    const limited = rateLimit(request, "parent-link", 10, 15 * 60_000, user.id);
    if (limited) return limited;
    return linkParent(user.id, data.code) ? ok({ done: true }) : fail("not_found", 404);
  },
  { mutating: true }
);
