import { z } from "zod";
import { fail, handler, ok, parseBody } from "@/server/http";
import { requireAuth, requireRole } from "@/server/rbac";
import { deleteVideo, findVideo, setPublished } from "@/server/videos";

type Ctx = { params: Promise<{ id: string }> };

/** Only an admin opens a video to everybody, because anyone can register as a teacher. */
export const PATCH = (request: Request, { params }: Ctx) =>
  handler(
    async () => {
      const { user, error } = await requireRole(["admin"]);
      if (error) return error;
      const { data, error: bad } = await parseBody(request, z.object({ published: z.boolean() }));
      if (bad) return bad;
      const video = findVideo((await params).id, user);
      if (!video) return fail("not_found", 404);
      setPublished(video.id, data.published);
      return ok({ published: data.published });
    },
    { mutating: true }
  )(request);

export const DELETE = (request: Request, { params }: Ctx) =>
  handler(
    async () => {
      const { user, error } = await requireAuth();
      if (error) return error;
      const video = findVideo((await params).id, user);
      if (!video) return fail("not_found", 404);
      if (video.owner_id !== user.id && user.role !== "admin") return fail("forbidden", 403);
      deleteVideo(video.id);
      return ok({ deleted: true });
    },
    { mutating: true }
  )(request);
