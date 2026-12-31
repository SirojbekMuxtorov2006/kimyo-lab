import { getCurrentUser } from "@/server/auth";
import { fail, handler, ok, rateLimit } from "@/server/http";
import { requireRole } from "@/server/rbac";
import { countVideos, listVideos, saveVideo, UploadError, videoMetaSchema } from "@/server/videos";
import { MAX_VIDEOS_PER_TEACHER, VIDEO_UPLOADERS } from "@/lib/videos";

export const GET = handler(async () => ok({ videos: listVideos(await getCurrentUser()) }));

/** The body is the video itself; its details travel URI-encoded in the `x-video-meta` header. */
export const POST = handler(
  async (request) => {
    const { user, error } = await requireRole(VIDEO_UPLOADERS);
    if (error) return error;
    const limited = rateLimit(request, "video", 20, 60 * 60_000, user.id);
    if (limited) return limited;

    let raw: unknown;
    try {
      raw = JSON.parse(decodeURIComponent(request.headers.get("x-video-meta") ?? ""));
    } catch {
      return fail("validation", 400, { meta: "invalid_json" });
    }
    const meta = videoMetaSchema.safeParse(raw);
    const size = Number(request.headers.get("content-length"));
    if (!meta.success || !request.body || !(size > 0)) return fail("validation", 422, { meta: "invalid" });
    if (user.role !== "admin" && countVideos(user.id) >= MAX_VIDEOS_PER_TEACHER) return fail("validation", 409, { file: "quota" });

    try {
      return ok({ id: await saveVideo(user, meta.data, request.body, size) }, { status: 201 });
    } catch (e) {
      if (e instanceof UploadError) return fail("validation", e.reason === "too_large" ? 413 : e.reason === "no_space" ? 507 : 422, { file: e.reason });
      throw e;
    }
  },
  { mutating: true }
);
