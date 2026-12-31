import { openAsBlob } from "node:fs";
import { getCurrentUser } from "@/server/auth";
import { fail, handler } from "@/server/http";
import { findVideo, parseRange, videoPath } from "@/server/videos";

/** Streams the video with byte ranges, so seeking works; `?download=1` saves it instead. */
export const GET = (request: Request, { params }: { params: Promise<{ id: string }> }) =>
  handler(async () => {
    const video = findVideo((await params).id, await getCurrentUser());
    if (!video) return fail("not_found", 404);
    const file = await openAsBlob(/* turbopackIgnore: true */ videoPath(video.id), { type: video.mime }).catch(() => null);
    if (!file) return fail("not_found", 404);

    const headers = new Headers({ "Content-Type": video.mime, "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=3600" });
    if (new URL(request.url).searchParams.get("download")) {
      const name = encodeURIComponent(`${video.title}.${video.mime === "video/webm" ? "webm" : "mp4"}`).replace(/['()*]/g, "");
      headers.set("Content-Disposition", `attachment; filename*=UTF-8''${name}`);
    }
    const range = parseRange(request.headers.get("range"), file.size);
    if (range === "invalid") return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${file.size}` } });
    if (!range) {
      headers.set("Content-Length", String(file.size));
      return new Response(file.stream(), { headers });
    }
    headers.set("Content-Range", `bytes ${range.start}-${range.end}/${file.size}`);
    headers.set("Content-Length", String(range.end - range.start + 1));
    return new Response(file.slice(range.start, range.end + 1).stream(), { status: 206, headers });
  })(request);
